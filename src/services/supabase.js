import { createClient } from '@supabase/supabase-js'

// Clean up any quotes or spacing added in .env file
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/^"|"$/g, '')
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim().replace(/^"|"$/g, '')

// Determine if we should use Mock fallback
export const isMock = !supabaseUrl || !supabaseAnonKey || 
                       supabaseUrl.includes('YOUR_') || 
                       supabaseAnonKey.includes('YOUR_') || 
                       supabaseUrl === '' || 
                       supabaseAnonKey === ''

// Helper to interact with LocalStorage for mock database
const getStorageItem = (key, defaultVal = []) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultVal
  } catch (e) {
    console.error('Error reading localStorage key:', key, e)
    return defaultVal
  }
}

const setStorageItem = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch (e) {
    console.error('Error writing localStorage key:', key, e)
  }
}

// Seed initial mock job postings & profiles if they don't exist
const seedMockData = () => {
  const jobsKey = 'smart_hr_jobs'
  const currentJobs = getStorageItem(jobsKey)
  if (currentJobs.length === 0) {
    const defaultJobs = [
      {
        id: '1',
        title: 'Senior React Developer',
        department: 'Engineering',
        location: 'Remote, US/India',
        description: 'We are looking for a senior front-end engineer to lead our dashboard experience. Experience with React, Vite, Tailwind CSS, and state management is required.',
        status: 'active',
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '2',
        title: 'HR Manager & Recruiter',
        department: 'People Operations',
        location: 'New York, NY (Hybrid)',
        description: 'Join our growing team and manage our hiring pipeline. You will be responsible for screening candidates, scheduling interviews, and issuing offer letters.',
        status: 'active',
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '3',
        title: 'Product Designer',
        department: 'Design',
        location: 'Remote',
        description: 'Looking for a UI/UX designer who can craft premium user interfaces and create high-fidelity interactive prototypes in Figma.',
        status: 'active',
        created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
    setStorageItem(jobsKey, defaultJobs)
  }

  const profilesKey = 'smart_hr_profiles'
  const currentProfiles = getStorageItem(profilesKey)
  if (currentProfiles.length === 0) {
    const defaultProfiles = [
      {
        id: 'mock-cand-1',
        email: 'candidate@test.com',
        full_name: 'Alice Candidate',
        role: 'candidate',
        created_at: new Date().toISOString()
      },
      {
        id: 'mock-hr-1',
        email: 'hr@test.com',
        full_name: 'Recruiter Bob',
        role: 'hr',
        created_at: new Date().toISOString()
      },
      {
        id: 'mock-int-1',
        email: 'interviewer@test.com',
        full_name: 'Interviewer Charlie',
        role: 'interviewer',
        created_at: new Date().toISOString()
      }
    ]
    setStorageItem(profilesKey, defaultProfiles)
  }
}

if (isMock) {
  console.log('⚠️ Supabase credentials missing or invalid. Running in fully functional MOCK DATABASE mode.');
  seedMockData()
}

// ----------------------------------------------------
// Mock Client Abstraction
// ----------------------------------------------------
class MockSupabaseClient {
  constructor() {
    this.authListeners = []
    
    // Auto login a default session if user wants to play around immediately (optional, let's keep it clear)
    // To make it feel real, we persist the logged-in user inside localStorage
  }

  get auth() {
    return {
      signUp: async ({ email, password, options }) => {
        await new Promise(resolve => setTimeout(resolve, 500))
        const profiles = getStorageItem('smart_hr_profiles')
        
        if (profiles.some(p => p.email.toLowerCase() === email.toLowerCase())) {
          return { data: { user: null }, error: new Error('User already exists') }
        }

        const newUser = {
          id: Math.random().toString(36).substring(2, 11),
          email: email.toLowerCase(),
          created_at: new Date().toISOString(),
          user_metadata: options?.data || {}
        }

        // Save user profile
        profiles.push({
          id: newUser.id,
          email: newUser.email,
          full_name: newUser.user_metadata.full_name || 'Guest User',
          role: newUser.user_metadata.role || 'candidate',
          created_at: newUser.created_at
        })
        setStorageItem('smart_hr_profiles', profiles)

        // Set session
        const session = { user: newUser, token: 'mock-jwt-token' }
        setStorageItem('smart_hr_session', session)
        this.triggerAuthChange('SIGNED_IN', session)

        return { data: { user: newUser, session }, error: null }
      },

      signInWithPassword: async ({ email, password }) => {
        await new Promise(resolve => setTimeout(resolve, 500))
        const profiles = getStorageItem('smart_hr_profiles')
        const userProfile = profiles.find(p => p.email.toLowerCase() === email.toLowerCase())

        if (!userProfile) {
          return { data: { user: null, session: null }, error: new Error('Invalid login credentials') }
        }

        const user = {
          id: userProfile.id,
          email: userProfile.email,
          created_at: userProfile.created_at,
          user_metadata: {
            full_name: userProfile.full_name,
            role: userProfile.role
          }
        }

        const session = { user, token: 'mock-jwt-token' }
        setStorageItem('smart_hr_session', session)
        this.triggerAuthChange('SIGNED_IN', session)

        return { data: { user, session }, error: null }
      },

      signOut: async () => {
        await new Promise(resolve => setTimeout(resolve, 200))
        localStorage.removeItem('smart_hr_session')
        this.triggerAuthChange('SIGNED_OUT', null)
        return { error: null }
      },

      getUser: async () => {
        const session = getStorageItem('smart_hr_session', null)
        return { data: { user: session ? session.user : null }, error: null }
      },

      getSession: async () => {
        const session = getStorageItem('smart_hr_session', null)
        return { data: { session }, error: null }
      },

      onAuthStateChange: (callback) => {
        this.authListeners.push(callback)
        const session = getStorageItem('smart_hr_session', null)
        callback('INITIAL_SESSION', session)
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                this.authListeners = this.authListeners.filter(l => l !== callback)
              }
            }
          }
        }
      }
    }
  }

  triggerAuthChange(event, session) {
    this.authListeners.forEach(listener => listener(event, session))
  }

  from(table) {
    const storageKey = `smart_hr_${table}`
    const data = getStorageItem(storageKey)

    // Helper class for building method chaining (similar to PostgREST)
    class QueryBuilder {
      constructor(data, client, key) {
        this.data = data
        this.client = client
        this.key = key
        this.error = null
      }

      select(queryStr = '*') {
        // Simple mock select (always returns everything, handles simple joins by returning nested user/job fields if hardcoded)
        return this
      }

      eq(field, value) {
        if (this.error) return this
        this.data = this.data.filter(item => {
          if (field === 'id' || field === 'candidate_id' || field === 'job_id' || field === 'email' || field === 'role') {
            return String(item[field]) === String(value)
          }
          return item[field] === value
        })
        return this
      }

      order(field, { ascending = true } = {}) {
        if (this.error) return this
        this.data = [...this.data].sort((a, b) => {
          if (a[field] < b[field]) return ascending ? -1 : 1
          if (a[field] > b[field]) return ascending ? 1 : -1
          return 0
        })
        return this
      }

      single() {
        if (this.error) return { data: null, error: this.error }
        return { data: this.data[0] || null, error: this.data.length === 0 ? new Error('No records found') : null }
      }

      async insert(newRecord) {
        await new Promise(resolve => setTimeout(resolve, 200))
        const records = getStorageItem(this.key)
        const recordWithId = Array.isArray(newRecord) 
          ? newRecord.map(r => ({ id: Math.random().toString(36).substring(2, 9), created_at: new Date().toISOString(), ...r }))
          : { id: Math.random().toString(36).substring(2, 9), created_at: new Date().toISOString(), ...newRecord }
        
        if (Array.isArray(recordWithId)) {
          records.push(...recordWithId)
        } else {
          records.push(recordWithId)
        }

        setStorageItem(this.key, records)
        return { data: recordWithId, error: null }
      }

      async update(updates) {
        await new Promise(resolve => setTimeout(resolve, 200))
        const records = getStorageItem(this.key)
        // Find matching item in records and update it
        let updatedRecords = records.map(item => {
          // Check if this item matches our query filters
          let match = true
          // Apply matching filters from this query builder's filtered data
          const currentIds = this.data.map(d => d.id)
          if (currentIds.includes(item.id)) {
            return { ...item, ...updates }
          }
          return item
        })
        setStorageItem(this.key, updatedRecords)
        return { data: updates, error: null }
      }

      async delete() {
        await new Promise(resolve => setTimeout(resolve, 200))
        const records = getStorageItem(this.key)
        const currentIds = this.data.map(d => d.id)
        const filteredRecords = records.filter(item => !currentIds.includes(item.id))
        setStorageItem(this.key, filteredRecords)
        return { data: null, error: null }
      }

      // Custom thenable to allow standard await supabase.from().select() usage
      then(onfulfilled) {
        onfulfilled({ data: this.data, error: this.error })
      }
    }

    return new QueryBuilder(data, this, storageKey)
  }

  get storage() {
    return {
      from: (bucket) => {
        return {
          upload: async (path, file) => {
            await new Promise(resolve => setTimeout(resolve, 500))
            // Convert file to mock base64/URL
            let url = ''
            if (file instanceof File || file instanceof Blob) {
              url = URL.createObjectURL(file)
            } else {
              url = `https://mockstorage.local/${bucket}/${path}`
            }

            // Save to mock storage record
            const mockStorage = getStorageItem('smart_hr_storage')
            mockStorage.push({ path, url, name: file.name || 'document.pdf' })
            setStorageItem('smart_hr_storage', mockStorage)

            return { data: { path }, error: null }
          },
          getPublicUrl: (path) => {
            const mockStorage = getStorageItem('smart_hr_storage')
            const fileRecord = mockStorage.find(item => item.path === path)
            return {
              data: {
                publicUrl: fileRecord ? fileRecord.url : `https://mockstorage.local/fallback-resume.pdf`
              }
            }
          }
        }
      }
    }
  }
}

// Export either real Supabase client or our MockClient
export const supabase = isMock
  ? new MockSupabaseClient()
  : createClient(supabaseUrl, supabaseAnonKey)

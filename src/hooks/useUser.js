import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export function useUser() {
  const [user, setUser] = useState(null)
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user ?? null))
  }, [])
  return user
}

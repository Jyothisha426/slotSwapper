import React, {createContext, useContext, useState, useEffect} from 'react'
const AuthContext = createContext()
export function AuthProvider({children}){
  const [token, setToken] = useState(localStorage.getItem('ss_token'))
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('ss_user')||'null'))
  useEffect(()=>{ localStorage.setItem('ss_token', token||'') },[token])
  useEffect(()=>{ localStorage.setItem('ss_user', JSON.stringify(user||null)) },[user])
  const api = (path, opts={})=>{
    opts.headers = opts.headers || {}
    if(token) opts.headers['Authorization'] = 'Bearer '+token
    return fetch('/api'+path, opts).then(async r=> {
      const txt = await r.text(); try{ return JSON.parse(txt)}catch(e){ return txt }
    })
  }
  return <AuthContext.Provider value={{token,setToken,user,setUser,api}}>{children}</AuthContext.Provider>
}
export const useAuth = ()=> useContext(AuthContext)

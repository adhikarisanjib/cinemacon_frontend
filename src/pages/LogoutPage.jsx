import { useEffect } from 'react'
import { useAuth } from '../context/AuthProvider'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const LogoutPage = () => {
    const navigate = useNavigate()
    const { clearTokens } = useAuth()

    useEffect(() => {
        clearTokens()
        toast.success('You have been logged out.')
        navigate('/login', { replace: true })
    }, [clearTokens, navigate])

    return (
        <div />
    )
}

export default LogoutPage

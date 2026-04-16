import { setUser,setError,setLoading } from "../state/auth.slice.js";
import { register,login } from "../service/auth.api.js";
import { useDispatch } from "react-redux";

export const useAuth = () => {
    const dispatch = useDispatch()

    async function handleRegister({email,contact,password,fullname,isSeller}){
        const data = await register({email,contact,password,fullname,isSeller})
        dispatch(setUser(data.user))
    }

    async function handleLogin({ email, password }) {

        const data = await login({ email, password })
        dispatch(setUser(data.user))
    }


    return { handleRegister ,handleLogin }
};
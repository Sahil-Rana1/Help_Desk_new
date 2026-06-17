import jwt from 'jsonwebtoken'


export async function auth(req,resp,next){
    try{
        const token = req.cookies.accessToken
        if(!token){
            return resp.status(401).json({
                message : "Token Not Found !"
            })
        }

        const decode = jwt.verify(token,process.env.SECRET_KEY)
        req.user = decode
        next()

    }catch(error){
        error : error.message
    }
}
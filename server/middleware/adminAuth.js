async function adminauth(req,res,next){
    const userType = await req.user._doc.role;
    // console.log(userType);
    if(userType === 'admin'){
        next();
    }else{
        return res.status(403).json({
            status:'User not admin'
        })
    }
}


module.exports = adminauth
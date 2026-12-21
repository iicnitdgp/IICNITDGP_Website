const auditModel = require('./../model/AuditUser')

async function auditUser(userData){
    try{

        const auditData = {
            name:userData.name ,
            email:userData.email ,
            phone:userData.phone,
            url:userData.url,
            method:userData.method
        }
        
        await auditModel.create(auditData);
        return true;
    }
    catch(err){
        console.log('failed to audit user');
        console.log(err);
        return false;
    }
}

module.exports = auditUser
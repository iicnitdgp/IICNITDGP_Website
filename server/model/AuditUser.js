const mongoose = require('mongoose')


const auditSchema = new mongoose.Schema(
    {
        name:{
            type:String,
            required:[true,'Name is required']
        },
        email:{
            type:String,
            required:[true,'Email is required']            
        },
        phone:{
            type:String,
            required:[true]
        },
        ipAddress:{
            type:String
        },
        url:{
            type:String
        }
    },
    {
        timestamps:true
    }
)

const auditModel = mongoose.model('UserAudit',auditSchema);
module.exports = auditModel;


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
        },
        method:{
            type:String
        }
    },
    {
        timestamps:true
    }
)

const UserAudit = mongoose.model('UserAudit',auditSchema);
module.exports = UserAudit;


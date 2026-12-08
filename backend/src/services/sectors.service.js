const Sector = require("../models/Sector")

async function getSectors(activeOnly = true){
    if (activeOnly) {
        return await Sector.find({active:true});
    }
    return await Sector.find({});
}
async function getSectorByid(id){
    return await Sector.findOne({_id: id, active: true});
}


module.exports = {getSectors,getSectorByid};
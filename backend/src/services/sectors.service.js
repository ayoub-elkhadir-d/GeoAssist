const Sector = require("../models/Sector")

async function getSectors(){
    return await Sector.find({active:true});

}
async function getSectorByid(id){
    return await Sector.findOne({_id: id, active: true});
}


module.exports = {getSectors,getSectorByid};
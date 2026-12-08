const  sectorsService = require("../services/sectors.service")

async function getSectors(req, res, next) {
  try {
    const activeOnly = req.query.active !== "false";
    const sectors = await sectorsService.getSectors(activeOnly);
    return res.status(200).json({ success: true, sectors });
  } catch (error) {
    return next(error);
  }
}

  async function getSectorById(req,res) {

    try {
         const {id} = req.body
       const sector = await sectorsService.getSectorByid(id);

       if(!sector) return res.status(404).json({secsses:false,error:"not found !!"});

       return res.status(200).json({sucsses:true,sector:sector})

    }catch(e){
       return res.status(500).json({sucsses:false,error:e})
    }
  }


  module.exports = {getSectors,getSectorById}
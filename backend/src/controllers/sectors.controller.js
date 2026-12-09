const  sectorsService = require("../services/sectors.service")

  async function getSectors(req,res) {

    try {
      
       const sectors = await sectorsService.getSectors();
       if(!sectors) return res.status(404).json({secsses:false,error:"no sectors available !!"});

       return res.status(200).json({sucsses:true,sectors:sectors})

    }catch(e){
       return res.status(500).json({sucsses:false,error:e})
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
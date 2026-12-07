const {nextItem,nextShortItem,SHORT_VERSION}=require('../../../lib/adaptive-assessment');
const {secureApi}=require('../../../lib/api-security');
const {validateAnswers}=require('../../../lib/assessment-validation');
module.exports=async(req,res)=>{
 if(!secureApi(req,res))return;
 try {const select=req.body?.questionnaire_version===SHORT_VERSION?nextShortItem:nextItem;const result=select(validateAnswers(req.body?.responses||{}));
 if(result.item){const {options,scale,...item}=result.item;result.item={...item,options:options?.map(({w,dimension,...o})=>o)};}
 return res.status(200).json(result);
 }catch(e){return res.status(400).json({error:'Invalid assessment answers.'});}
};

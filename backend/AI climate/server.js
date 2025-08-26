const express =require('express');

const port = 5000
const app = express();

app.use(express.json());

app.get('/',(req,res)=>{
    res.send({message:"backend linked"});
})

app.listen(5000,(req,res)=>{
    console.log(`running at http://localhost:${port}`);
})
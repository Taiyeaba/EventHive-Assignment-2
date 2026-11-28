import cors from "cors";

import express from "express"
const app = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/",(req,res) => {
   res.send({message:"hello world"})
})











export default app;


const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");

const app = express();
app.use(bodyParser.json());
app.use(express.static("public"));

const DB = "db.json";

// load dữ liệu
let db = { users:{}, history:[] };
if(fs.existsSync(DB)){
  db = JSON.parse(fs.readFileSync(DB));
}

// lưu dữ liệu
function save(){
  fs.writeFileSync(DB, JSON.stringify(db,null,2));
}

// ===== ĐĂNG KÝ =====
app.post("/register",(req,res)=>{
  const {user,pass} = req.body;

  if(db.users[user]){
    return res.json({ok:false,msg:"Tài khoản đã tồn tại"});
  }

  db.users[user] = {pass,money:0};
  save();

  res.json({ok:true,msg:"Đăng ký thành công"});
});

// ===== ĐĂNG NHẬP =====
app.post("/login",(req,res)=>{
  const {user,pass} = req.body;

  const u = db.users[user];
  if(!u || u.pass !== pass){
    return res.json({ok:false,msg:"Sai tài khoản"});
  }

  res.json({ok:true,money:u.money});
});

// ===== NẠP THẺ (DEMO) =====
app.post("/napthe",(req,res)=>{
  const {user,code} = req.body;

  if(!db.users[user]){
    return res.json({ok:false,msg:"User không tồn tại"});
  }

  // demo: mã đúng = 123456
  if(code === "123456"){
    db.users[user].money += 10000;

    db.history.push({
      user,
      amount:10000,
      time:new Date()
    });

    save();

    res.json({ok:true,msg:"Nạp thành công"});
  }else{
    res.json({ok:false,msg:"Thẻ sai"});
  }
});

// ===== LỊCH SỬ =====
app.get("/history",(req,res)=>{
  const user = req.query.user;

  const data = db.history.filter(i => i.user === user);
  res.json(data);
});

// ===== PORT CHO RENDER =====
const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>{
  console.log("Server chạy tại port " + PORT);
});

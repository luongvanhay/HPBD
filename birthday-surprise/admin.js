import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, collection, getDocs, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getFirestore(app);
const loginPanel=document.querySelector("#loginPanel"), dashboard=document.querySelector("#dashboard"), logoutBtn=document.querySelector("#logoutBtn");
const labels={
  proposal:"Lời ngỏ",
  note:"Lời nhắn thêm",
  feeling:"Cảm xúc",
  gift:"Phần yêu thích",
  wish:"Mong muốn",
  message:"Lời nhắn"
};
document.querySelector("#loginBtn").addEventListener("click",async()=>{
  const email=document.querySelector("#email").value.trim(),password=document.querySelector("#password").value;
  document.querySelector("#loginError").textContent="";
  try{await signInWithEmailAndPassword(auth,email,password)}catch(e){document.querySelector("#loginError").textContent="Đăng nhập thất bại. Kiểm tra email, mật khẩu và quyền truy cập."}
});
logoutBtn.addEventListener("click",()=>signOut(auth));
onAuthStateChanged(auth,user=>{
  loginPanel.classList.toggle("hidden",!!user);dashboard.classList.toggle("hidden",!user);logoutBtn.classList.toggle("hidden",!user);
  if(user)loadResponses();
});
document.querySelector("#refreshBtn").addEventListener("click",loadResponses);
async function loadResponses(){
  const target=document.querySelector("#responses");target.innerHTML='<p class="muted">Đang tải...</p>';
  try{
    const q=query(collection(db,"birthdayResponses"),orderBy("submittedAt","desc"),limit(100));
    const snap=await getDocs(q);document.querySelector("#totalCount").textContent=snap.size;
    const latest=snap.docs[0]?.data()?.submittedAt?.toDate();
    document.querySelector("#latestDate").textContent=latest?latest.toLocaleDateString("vi-VN"):"—";
    if(snap.empty){target.innerHTML='<div class="empty">Chưa có ai gửi câu trả lời.</div>';return}
    target.innerHTML="";
    snap.forEach((doc,index)=>{
      const data=doc.data(),answers=data.answers||{},date=data.submittedAt?.toDate()?.toLocaleString("vi-VN")||"Đang cập nhật";
      const card=document.createElement("article");card.className="response";
      const top=document.createElement("div");top.className="response-top";
      const title=document.createElement("strong");title.textContent=`Phản hồi #${snap.size-index}`;
      const time=document.createElement("time");time.textContent=date;top.append(title,time);card.append(top);
      const entries=Object.entries(answers).filter(([key])=>Object.prototype.hasOwnProperty.call(labels,key));
      const grid=document.createElement("div");grid.className="answer-grid";
      grid.classList.toggle("single-answer",entries.length===1);
      entries.forEach(([key,answer])=>{
        const wrap=document.createElement("div");wrap.className=`answer${key==="note"?" answer-note":""}`;const b=document.createElement("b");b.textContent=key==="note"&&!answers.proposal?"Câu trả lời":labels[key];
        const value=document.createElement("span");value.textContent=typeof answer==="string"&&answer.trim()?answer:"—";wrap.append(b,value);grid.append(wrap);
      });
      card.append(grid);target.append(card);
    });
  }catch(e){console.error(e);target.innerHTML='<div class="empty">Không tải được dữ liệu. Kiểm tra Firestore Rules và quyền admin.</div>'}
}
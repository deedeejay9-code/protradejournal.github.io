let trades = JSON.parse(localStorage.getItem('trades')) || [];
let chart;

function login(){
document.getElementById('login-container').classList.add('hidden');
document.getElementById('dashboard').classList.remove('hidden');
renderTrades();
}

function register(){
login();
}

function logout(){
location.reload();
}

function addTrade(){
const date = document.getElementById('date').value;
const pair = document.getElementById('pair').value;
const risk = document.getElementById('risk').value;
const profit = parseFloat(document.getElementById('profit').value);
const screenshot = document.getElementById('screenshot').files[0];

const reader = new FileReader();
reader.onload = function(e){
const trade = {
date, pair, risk, profit,
screenshot: e.target.result
};
trades.push(trade);
saveTrades();
renderTrades();
}
if(screenshot){
reader.readAsDataURL(screenshot);
}else{
reader.onload({target:{result:null}});
}
}

function saveTrades(){
localStorage.setItem('trades', JSON.stringify(trades));
}

function renderTrades(){
const table = document.getElementById('tradeTable');
table.innerHTML='';

let total=0;
let wins=0;
let equity=[];
let sum=0;

trades.forEach((t,i)=>{
sum += t.profit;
equity.push(sum);

if(t.profit>0) wins++;
total++;

const row = `<tr>
<td>${t.date}</td>
<td>${t.pair}</td>
<td>${t.risk}</td>
<td>${t.profit}</td>
<td>${t.screenshot?'<img src="'+t.screenshot+'" width="50">':''}</td>
<td><button onclick="deleteTrade(${i})">X</button></td>
</tr>`;

table.innerHTML += row;
});

const winrate = total?((wins/total)*100).toFixed(1):0;

document.getElementById('stats').innerText =
`Trades: ${total} | Winrate: ${winrate}% | Net: ${sum}`;

renderChart(equity);
}

function renderChart(data){
const ctx = document.getElementById('equityChart');

if(chart) chart.destroy();

chart = new Chart(ctx, {
type:'line',
data:{
labels:data.map((_,i)=>i+1),
datasets:[{label:'Equity',data:data}]
}
});
}

function deleteTrade(i){
trades.splice(i,1);
saveTrades();
renderTrades();
}

function exportCSV(){
let csv="Date,Pair,Risk,Profit\n";
trades.forEach(t=>{
csv += `${t.date},${t.pair},${t.risk},${t.profit}\n`;
});
const blob = new Blob([csv]);
const a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = "trades.csv";
a.click();
}

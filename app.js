const screens = ["dashboard","client","scope","measure","pricing","quoteScreen"];

function go(id){
  screens.forEach(s => document.getElementById(s).classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo(0,0);
  calculate();
  refreshDashboard();
}

function val(id){
  const el = document.getElementById(id);
  if(!el) return 0;
  const x = parseFloat(el.value);
  return isNaN(x) ? 0 : x;
}

function usd(x){
  x = Math.round(x);
  return "$" + x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function selectedScopes(){
  return Array.from(document.querySelectorAll(".scope:checked")).map(x => x.value);
}

function calculate(){
  const subtotal =
    val("walls") * val("rateWalls") +
    val("ceilings") * val("rateCeilings") +
    val("baseboards") * val("rateBase") +
    val("crown") * val("rateCrown") +
    val("doors") * val("rateDoor") +
    val("windows") * val("rateWindow") +
    val("closets") * val("rateCloset") +
    val("drywall") * val("rateDrywall") +
    val("cabDoors") * val("rateCabDoor") +
    val("cabDrawers") * val("rateCabDrawer") +
    val("fenceDeck") * val("rateFenceDeck") +
    val("epoxy") * val("rateEpoxy");

  let factor = val("finish") * val("difficulty") * val("colors");
  if(!factor || factor <= 0) factor = 1;

  const total = Math.round((subtotal * factor) / 10) * 10;
  const adjustments = total - subtotal;
  const deposit = Math.round(total * 0.35);
  const balance = total - deposit;

  const set = (id, value) => {
    const el = document.getElementById(id);
    if(el) el.innerText = usd(value);
  };

  set("subtotal", subtotal);
  set("adjustments", adjustments);
  set("total", total);
  set("deposit", deposit);
  set("balance", balance);

  return {subtotal,total,adjustments,deposit,balance};
}

function generateQuote(){
  const r = calculate();
  const client = document.getElementById("clientName").value || "Cliente";
  const phone = document.getElementById("clientPhone").value || "";
  const email = document.getElementById("clientEmail").value || "";
  const address = document.getElementById("clientAddress").value || "Dirección del proyecto";
  const zip = document.getElementById("zip").value || "";
  const scopes = selectedScopes().join(", ") || "Painting project";
  const today = new Date().toLocaleDateString("en-US");
  const notes = buildNotes();

  const text =
`ALLPAINT SOLUTIONS
Professional Painting Estimate

Date: ${today}

CLIENT
Name: ${client}
Phone: ${phone}
Email: ${email}
Project Address: ${address}
ZIP: ${zip}

SCOPE OF WORK
${scopes}

PROJECT DETAILS
${notes}

ESTIMATE SUMMARY
Subtotal Base: ${usd(r.subtotal)}
Adjustments: ${usd(r.adjustments)}
Recommended Price: ${usd(r.total)}

Payment Schedule:
Deposit 35%: ${usd(r.deposit)}
Final Balance: ${usd(r.balance)}

Includes:
- Basic surface preparation
- Protection of work areas
- Labor and standard painting application according to agreed scope
- Basic cleanup after completion

Exclusions / Conditions:
Price may change if hidden damage, moisture, extensive repairs, specialty texture, major color changes, additional coats, wood replacement, or scope changes are discovered.

Thank you for considering AllPaint Solutions.`;

  document.getElementById("quoteText").innerText = text;
  go("quoteScreen");
  return text;
}

function buildNotes(){
  const lines = [];
  if(val("walls")) lines.push(`Walls/Siding: ${val("walls")} ft²`);
  if(val("ceilings")) lines.push(`Ceilings/Soffit: ${val("ceilings")} ft²`);
  if(val("baseboards")) lines.push(`Baseboards: ${val("baseboards")} linear ft`);
  if(val("crown")) lines.push(`Crown/Fascia: ${val("crown")} linear ft`);
  if(val("doors")) lines.push(`Doors: ${val("doors")}`);
  if(val("windows")) lines.push(`Windows/Trim: ${val("windows")}`);
  if(val("closets")) lines.push(`Closets: ${val("closets")}`);
  if(val("drywall")) lines.push(`Drywall patches: ${val("drywall")}`);
  if(val("cabDoors")) lines.push(`Cabinet doors: ${val("cabDoors")}`);
  if(val("cabDrawers")) lines.push(`Cabinet drawers: ${val("cabDrawers")}`);
  if(val("fenceDeck")) lines.push(`Fence/Deck: ${val("fenceDeck")} ft²`);
  if(val("epoxy")) lines.push(`Epoxy garage floor: ${val("epoxy")} ft²`);
  return lines.length ? lines.join("\n") : "Scope details to be confirmed on-site.";
}

function saveQuote(){
  const r = calculate();
  const quote = {
    date: new Date().toISOString(),
    client: document.getElementById("clientName").value || "Cliente",
    total: r.total
  };
  const list = JSON.parse(localStorage.getItem("aps_quotes") || "[]");
  list.unshift(quote);
  localStorage.setItem("aps_quotes", JSON.stringify(list.slice(0,50)));
  alert("Cotización guardada en este iPhone.");
  refreshDashboard();
}

function refreshDashboard(){
  const list = JSON.parse(localStorage.getItem("aps_quotes") || "[]");
  const count = list.length;
  const total = list.reduce((sum,q)=>sum + (q.total || 0),0);
  document.getElementById("statQuotes").innerText = count;
  document.getElementById("statSold").innerText = usd(total);
  document.getElementById("lastQuote").innerText = count ? `${list[0].client} — ${usd(list[0].total)}` : "Todavía no generaste una cotización.";
}

function copyQuote(){
  const text = document.getElementById("quoteText").innerText;
  navigator.clipboard.writeText(text).then(()=>alert("Cotización copiada."));
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".calc").forEach(el => {
    el.addEventListener("input", calculate);
    el.addEventListener("change", calculate);
  });
  calculate();
  refreshDashboard();
});

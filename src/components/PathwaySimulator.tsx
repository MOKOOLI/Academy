import {useState} from "react";
import {betaOxidationSummary} from "../engine";
export function PathwaySimulator(){
 const [carbon,setCarbon]=useState(16);
 const result=betaOxidationSummary(carbon);
 return <section className="simulator"><div className="sim-head"><div><small>INTERACTIVE MODEL</small><h3>شبیه‌ساز ساده بتا اکسیداسیون</h3></div><span>مدل اسید چرب اشباع زوج‌کربن</span></div><label htmlFor="carbon-range">طول زنجیره: C{carbon}</label><input id="carbon-range" type="range" min="4" max="24" step="2" value={carbon} onChange={e=>setCarbon(Number(e.target.value))}/><div className="carbon-chain">{Array.from({length:carbon},(_,i)=><i key={i} title={`Carbon ${i+1}`}>{i+1}</i>)}</div><div className="sim-results"><span><b>{result.cycles}</b><small>دور چرخه</small></span><span><b>{result.acetylCoA}</b><small>Acetyl-CoA</small></span><span><b>{result.nadh}</b><small>NADH</small></span><span><b>{result.fadh2}</b><small>FADH₂</small></span></div><p>برای زنجیره اشباع زوج‌کربن: تعداد دورها n/2−1 و تعداد acetyl-CoA برابر n/2 است. این مدل، اکسیداسیون زنجیره‌های فرد، غیراشباع و اکسیداسیون پراکسی‌زومی را پوشش نمی‌دهد.</p></section>;
}

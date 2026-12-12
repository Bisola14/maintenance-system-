import React, { useState } from 'react';
function RepairCompletion({ repair, addCompletion, saving, cancel }) {
    const [form,setForm] = useState({executionDate:'', performedProcedures:'', serviceAmount:'', spareParts:'', work:''});
    const change = e => setForm(old => ({...old,[e.target.name]:e.target.value}));
    const amounts = ['serviceAmount','spareParts','work'];
    const total = amounts.reduce((sum,k)=>sum + Math.round(Number(form[k] || 0)*100),0)/100;
    return <form className="repair-form" onSubmit={e => {e.preventDefault(); addCompletion(form);}}>
        <h2>Complete repair #{repair.id}</h2>
        <p>{repair.product} · {repair.model}</p>
        <label>Execution date<input type="date" name="executionDate" min={repair.serviceDate} value={form.executionDate} onChange={change} required/></label>
        <label>Performed procedures<textarea name="performedProcedures" value={form.performedProcedures} onChange={change} required/></label>
        <div className="form-grid">{amounts.map((key,i)=><label key={key}>{['Service charge','Spare parts','Labour'][i]}<input name={key} type="number" min="0" max="1000000" step="0.01" value={form[key]} onChange={change}/></label>)}</div>
        <p className="total">Total (CAD): ${total.toFixed(2)}</p>
        <div className="actions"><button disabled={saving} type="submit">Mark completed</button><button type="button" className="secondary" onClick={cancel} disabled={saving}>Cancel</button></div>
    </form>;
}
export default RepairCompletion;

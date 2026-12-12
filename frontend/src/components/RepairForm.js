import React, { useState } from 'react';
const initial = {product:'', model:'', modelNumber:'', purchaseDate:'', receiptNumber:'', warrantyValid:false, faultDescription:'', leasingBike:false, name:'', phone:'', email:'', serviceDate:''};
function RepairForm({ addRepair, saving }) {
    const [form, setForm] = useState(initial);
    const change = e => setForm(old => ({ ...old, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
    const field = (name, label, type='text', required=false) => <label>{label}<input name={name} type={type} value={form[name]} onChange={change} required={required} /></label>;
    async function submit(e) {
        e.preventDefault();
        const { name, phone, email, ...rest } = form;
        if (await addRepair({...rest, customer:{name,phone,email}})) setForm(initial);
    }
    return <form className="repair-form" onSubmit={submit}>
        <h2>New repair</h2><h3>Product details</h3>
        <div className="form-grid">
            {field('product','Product','text',true)}{field('model','Model','text',true)}
            {field('modelNumber','Model number')}{field('receiptNumber','Receipt number')}
            {field('purchaseDate','Purchase date','date')}{field('serviceDate','Reception date','date',true)}
            <label className="check"><input name="warrantyValid" type="checkbox" checked={form.warrantyValid} onChange={change}/> Warranty valid</label>
            <label className="check"><input name="leasingBike" type="checkbox" checked={form.leasingBike} onChange={change}/> Leasing bike</label>
        </div>
        <label>Fault description<textarea name="faultDescription" value={form.faultDescription} onChange={change} required /></label>
        <h3>Customer details</h3>
        <div className="form-grid">{field('name','Name','text',true)}{field('phone','Phone','tel',true)}{field('email','Email','email',true)}</div>
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create repair'}</button>
    </form>;
}
export default RepairForm;

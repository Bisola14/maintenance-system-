import React from 'react';
function RepairList({ repairs, onComplete, saving }) {
    if (!repairs.length) return <p className="empty">No matching repairs.</p>;
    return <div className="table-wrap"><table>
        <thead><tr><th>ID / Product</th><th>Customer</th><th>Received</th><th>Status</th><th>Details</th></tr></thead>
        <tbody>{repairs.map(repair => <tr key={repair.id}>
            <td><strong>#{repair.id} · {repair.product}</strong><small>{repair.model}</small><small>{repair.faultDescription}</small></td>
            <td>{repair.customer?.name}<small>{repair.customer?.phone}</small></td>
            <td>{repair.serviceDate}</td>
            <td><span className={'badge '+repair.status}>{repair.status === 'completed' ? 'Completed' : 'Open'}</span></td>
            <td>{repair.status === 'completed' ? <>
                <strong>${Number(repair.totalAmount || 0).toFixed(2)}</strong><small>{repair.executionDate}</small><small>{repair.performedProcedures}</small>
            </> : <button type="button" className="secondary complete-button" disabled={saving} onClick={()=>onComplete(repair)}>Complete</button>}</td>
        </tr>)}</tbody>
    </table></div>;
}
export default RepairList;

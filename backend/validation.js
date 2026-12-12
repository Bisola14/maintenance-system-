const text = (value, max = 500) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const date = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
function intake(body = {}) {
  const customer = body.customer || {};
  const record = {
    product: text(body.product), model: text(body.model), modelNumber: text(body.modelNumber),
    purchaseDate: text(body.purchaseDate), receiptNumber: text(body.receiptNumber),
    warranty: body.warrantyValid === true ? 'Yes' : 'No',
    faultDescription: text(body.faultDescription, 2000),
    leaseBike: body.leasingBike === true ? 'Yes' : 'No',
    customerDetails: JSON.stringify({ name: text(customer.name), phone: text(customer.phone), email: text(customer.email) }),
    serviceReceptionDate: text(body.serviceDate)
  };
  if (!record.product || !record.model || !record.faultDescription || !text(customer.name) || !text(customer.phone) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(customer.email)) || !date(record.serviceReceptionDate) ||
      (record.purchaseDate && (!date(record.purchaseDate) || record.purchaseDate > record.serviceReceptionDate))) {
    throw new Error('Provide product, model, fault, customer contact and valid reception/purchase dates.');
  }
  return record;
}
function completion(body = {}, received) {
  const serviceExecutionDate = text(body.executionDate);
  const performedProcedures = text(body.performedProcedures, 2000);
  if (!date(serviceExecutionDate) || serviceExecutionDate < received || !performedProcedures) {
    throw new Error('Provide procedures and an execution date on or after reception.');
  }
  const amounts = ['serviceAmount', 'spareParts', 'work'].map(key => {
    const raw = body[key] ?? 0;
    if (typeof raw !== 'number' && typeof raw !== 'string') throw new Error('Invalid amount.');
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0 || n > 1000000) throw new Error('Amounts must be non-negative and at most 1,000,000.');
    return Math.round(n * 100);
  });
  return { serviceExecutionDate, performedProcedures, serviceAmount: amounts[0]/100,
    spareParts: amounts[1]/100, work: amounts[2]/100, totalAmount: amounts.reduce((a,b)=>a+b,0)/100 };
}
function serialize(row) {
  let customer = {};
  try { customer = JSON.parse(row.customerDetails) || {}; } catch { customer = { name: row.customerDetails || '' }; }
  const { customerDetails, ...record } = row;
  return { ...record, customer, serviceDate: row.serviceReceptionDate,
    executionDate: row.serviceExecutionDate, status: row.serviceExecutionDate ? 'completed' : 'open' };
}
module.exports = { intake, completion, serialize };

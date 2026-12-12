import { render, screen } from '@testing-library/react';
import App from './App';
test('shows the repair dashboard and loads persisted records', async () => {
  global.fetch = jest.fn().mockResolvedValue({ok:true,json:async()=>[{id:1,product:'Demo bike',model:'City',status:'open',customer:{name:'Demo'},serviceDate:'2026-12-12'}]});
  render(<App />);
  expect(screen.getByRole('heading',{name:'Maintenance & Repair System'})).toBeInTheDocument();
  expect(await screen.findByText(/Demo bike/)).toBeInTheDocument();
  expect(screen.getByRole('button',{name:'Complete'})).toBeInTheDocument();
});

import { spec, specEntry } from './data';

const specGroups = [
  { group: 'Charging & source selection', rows: [['Adapter input','charger input voltage'], ['Constant current','charger CC current'], ['Constant voltage','charger CV voltage']] },
  { group: 'Solar MPPT', rows: [['Proposed panel','solar panel nominal power'], ['Fractional Voc target','fractional Voc operating range']] },
  { group: 'USB output', rows: [['Output voltage','USB output voltage'], ['Shared output current','USB total current']] },
  { group: 'Battery storage', rows: [['Nominal voltage','battery nominal voltage'], ['Capacity','battery capacity'], ['Nominal energy','battery nominal energy']] },
  { group: 'DC-to-AC inverter', rows: [['Continuous output','AC continuous output'], ['Nominal AC voltage','inverter output voltage nominal'], ['Output frequency','inverter frequency']] },
  { group: 'Protection', rows: [['Battery fuse','battery fuse'], ['Low-voltage disconnect','low voltage disconnect']] },
];
export function Specifications(){return <div className="specifications" aria-labelledby="spec-heading"><div className="spec-intro"><div><span className="label">DESIGN TARGETS</span><h3 id="spec-heading">The design, at a glance.</h3></div><p>These preliminary targets are unverified. Confirm operating limits and component ratings before treating them as design requirements.</p></div><table><caption className="sr-only">Selected proposed specifications grouped by subsystem</caption><thead><tr><th scope="col">Subsystem / parameter</th><th scope="col">Target</th><th scope="col">Status</th></tr></thead>{specGroups.map(({group,rows})=><tbody key={group}><tr className="group-row"><th colSpan={3} scope="rowgroup">{group}</th></tr>{rows.map(([label,name])=>{const item=specEntry(name);return <tr key={name}><th scope="row">{label}</th><td data-label="Target">{spec(name)}</td><td data-label="Status">{item.status} · {item.verification}</td></tr>})}</tbody>)}</table><p className="spec-note">Monitoring and battery indication are proposed; no instrument readings are established in the available evidence.</p></div>}

import Modal from './Modal';
import Button from './Button';

const R = ({ children }) => <span className="inline-block border border-danger-600 px-1 text-danger-600">{children}</span>;
const td = 'border border-[#555] px-2 py-1.5 align-top';

/** Sample ACORD 25 certificate. Red-boxed fields must match on the subcontractor's certificate. */
export default function GLTemplateModal({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} size="lg" title="GL Template — Certificate of Liability Insurance" footer={<Button size="sm" onClick={onClose}>Back</Button>}>
      <p className="mb-4 text-sm text-muted">Fields highlighted in red must match on your certificate.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse border border-[#555] font-[Arial,sans-serif] text-[10.5px] leading-snug text-black">
          <tbody>
            <tr>
              <td className={td} colSpan={2}><b className="text-sm">ACORD®</b></td>
              <td className={`${td} text-center text-sm font-bold`} colSpan={4}>CERTIFICATE OF LIABILITY INSURANCE</td>
              <td className={td}>DATE<br /><R>07/23/2026</R></td>
            </tr>
            <tr><td className={td} colSpan={7}>THIS CERTIFICATE IS ISSUED AS A MATTER OF INFORMATION ONLY AND CONFERS NO RIGHTS UPON THE CERTIFICATE HOLDER. THIS CERTIFICATE DOES NOT AFFIRMATIVELY OR NEGATIVELY AMEND, EXTEND OR ALTER THE COVERAGE AFFORDED BY THE POLICIES BELOW.</td></tr>
            <tr>
              <td className={td} colSpan={3}><b>PRODUCER</b><br />Your Insurance Agency, Inc.<br />PO Box 00000<br />City, ST 00000</td>
              <td className={td} colSpan={4}><b>INSURER(S) AFFORDING COVERAGE</b><br />INSURER A: <R>GL Insurance Company Name</R><br />NAIC # 00000</td>
            </tr>
            <tr>
              <td className={td} colSpan={3}><b>INSURED</b><br /><R>Company Name<br />Company Address<br />City, State, Zip Code</R></td>
              <td className={td} colSpan={4} />
            </tr>
            <tr className="bg-[#eee] font-bold">
              <td className={td}>INSR LTR</td><td className={td}>TYPE OF INSURANCE</td><td className={td}>ADDL INSD</td>
              <td className={td}>POLICY NUMBER</td><td className={td}>POLICY EFF</td><td className={td}>POLICY EXP</td><td className={td}>LIMITS</td>
            </tr>
            <tr>
              <td className={td}><R>A</R></td>
              <td className={td}>☒ COMMERCIAL GENERAL LIABILITY<br />☒ OCCUR<br />GEN'L AGGREGATE LIMIT APPLIES PER: ☒ POLICY</td>
              <td className={td}><R>X</R></td>
              <td className={td}><R>POLICY-GL-0000</R></td>
              <td className={td}><R>05/23/2026</R></td>
              <td className={td}><R>05/23/2027</R></td>
              <td className={td}>EACH OCCURRENCE $1,000,000<br />DAMAGE TO RENTED PREMISES $100,000<br />MED EXP $15,000<br />PERSONAL &amp; ADV INJURY $1,000,000<br />GENERAL AGGREGATE $2,000,000<br />PRODUCTS – COMP/OP AGG $2,000,000</td>
            </tr>
            <tr><td className={td} /><td className={td}>AUTOMOBILE LIABILITY</td><td className={td} colSpan={4} /><td className={td}>COMBINED SINGLE LIMIT $</td></tr>
            <tr><td className={td} /><td className={td}>WORKERS COMPENSATION AND EMPLOYERS' LIABILITY</td><td className={td} colSpan={4} /><td className={td}>E.L. EACH ACCIDENT $</td></tr>
            <tr><td className={td} colSpan={7}><b>DESCRIPTION OF OPERATIONS / LOCATIONS / VEHICLES</b><br /><R>The Certificate Holder is MG Bros Construction, Inc. The Certificate Holder is an Additional Insured on the General Liability Policy.</R></td></tr>
            <tr>
              <td className={td} colSpan={3}><b>CERTIFICATE HOLDER</b><br /><R>MG Bros Construction, Inc.<br />Holder Address<br />City, ST 00000</R></td>
              <td className={td} colSpan={4}><b>CANCELLATION</b><br />SHOULD ANY OF THE ABOVE DESCRIBED POLICIES BE CANCELLED BEFORE THE EXPIRATION DATE THEREOF, NOTICE WILL BE DELIVERED IN ACCORDANCE WITH THE POLICY PROVISIONS.<br /><br />AUTHORIZED REPRESENTATIVE</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

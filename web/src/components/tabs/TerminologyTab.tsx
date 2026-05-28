export default function TerminologyTab() {
  return (
    <section className="tab-content terminology-tab">
      <div className="left-pane">
        <h3>Acronyms and abbreviations</h3>
        <dl className="term-glossary">
          <dt>BSD</dt>
          <dd>Bead seat diameter - rim diameter where the tire bead seats, in millimeters. Defines the wheel size standard (for example 622 for many road and 29-inch setups).</dd>
          <dt>ETRTO</dt>
          <dd>European Tyre and Rim Technical Organisation sizing - width and BSD printed on many tires (for example 37-622). The second number is BSD.</dd>
          <dt>HTA</dt>
          <dd>Head tube angle - angle of the steering axis from horizontal. Steeper (larger number) usually means quicker steering for the same trail.</dd>
          <dt>BB</dt>
          <dd>Bottom bracket - spindle height and drop affect standover feel and how frame geometry interacts with wheel radius.</dd>
          <dt>OD</dt>
          <dd>Outer diameter - overall tire diameter used in this tool as BSD plus twice the inflated section height (width-driven estimate).</dd>
          <dt>PSI</dt>
          <dd>Pounds per square inch - tire pressure. Bar and kPa are other common units; this app outputs PSI estimates.</dd>
          <dt>Q-factor</dt>
          <dd>
            Horizontal width between the outside face of the crank arms where the pedals are threaded in -
            determines width of feet when pedalling, and can affect pedal strikes in cornering.
          </dd>
          <dt>TT / Tri</dt>
          <dd>Time trial / triathlon - bike category often using steeper angles and different weight distribution than endurance road.</dd>
          <dt>F/R</dt>
          <dd>Front / rear - used for weight split presets (what share of total load each wheel carries).</dd>
        </dl>

        <h3>Wheel and tire sizing</h3>
        <ul className="term-list">
          <li>
            Marketing names (700c, 29er, 650b) describe a BSD family, not one exact tire diameter. Two tires on the same BSD can have very different outer diameters.
          </li>
          <li>
            Nominal width (28 mm, 2.1 in, and so on) is not the same as measured casing width on your rim; rim internal width changes how a tire spreads.
          </li>
          <li>
            Custom BSD in the tire strip lets you model odd sizes (small folders, BMX, juvenile wheels) without adding a catalog entry.
          </li>
        </ul>
      </div>

      <div className="right-pane">
        <h3>What is trail?</h3>
        <p>
          Trail is the horizontal distance from where the steering axis meets the ground to where the front tire contact patch touches the ground.
          The steering axis is the line through the head tube / fork steerer. A longer trail makes the front wheel want to stay straight;
          a shorter trail makes the bike easier to flick into turns.
        </p>
        <p>
          This app computes mechanical trail only from outer wheel radius, head tube angle, and fork offset:
        </p>
        <p className="term-formula">
          trail ≈ (radius × cos(HTA) − fork offset) / sin(HTA)
        </p>
        <p>
          Pneumatic trail (extra stability from tire carcass flex under load) is not included yet. Real-world handling also depends on
          stem length, bar width, fork stiffness, and rider position.
        </p>

        <h3>Trail rules of thumb</h3>
        <ul className="term-list">
          <li>
            Bigger tires (larger radius) increase trail if HTA and fork offset stay the same - a common reason swapping to a larger tire
            can feel slightly slower to steer.
          </li>
          <li>
            Steeper HTA or less fork offset usually reduces trail; slacker HTA or more offset increases it.
          </li>
          <li>
            Many road and gravel bikes land roughly in the ~50-65 mm mechanical trail range, but frame design and rider preference vary widely.
            There is no single perfect number.
          </li>
          <li>
            Compare tires in the Trail tab using the same bike geometry inputs; use the delta vs your baseline tire to see how a swap changes feel.
          </li>
        </ul>

        <h3>Other rules of thumb used in this tool</h3>
        <ul className="term-list">
          <li>
            Rim fit heuristic: aim for tire width roughly between 1.4× and 2.4× the internal rim width for a round, supported profile (see Tire tab rim-fit notes).
          </li>
          <li>
            Pressure estimates depend on total load, tire width, surface, tube vs tubeless, and comfort vs speed priority - treat outputs as starting points, not targets.
          </li>
          <li>
            Contact patch area is modeled as load divided by pressure; length and width come from a simplified chord geometry, not a full tire finite-element model.
          </li>
          <li>
            When you change wheel size, check bottom bracket height (auto-derived from tire radius and published BB drop) and front trail together - both move with diameter.
          </li>
          <li>
            Frame clearance: measure from the tire crown to bridges and stays; a few millimeters of spare room per side is safer than a tight visual fit.
          </li>
          <li>
            Pedal strike risk rises with longer cranks, wider pedals, and steeper lean angles - use conservative lean limits until you verify on the bike.
          </li>
        </ul>
      </div>
    </section>
  );
}

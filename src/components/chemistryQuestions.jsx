import React from 'react';
import { LiFDiagram } from './battle/Diagrams';

export const chemistryQuestions = [
  // Unit 5: Atomic Structure
  {
    unit: "Unit 5 - Atomic structure",
    question: "What is the approximate diameter of an atom?",
    options: ["10⁻¹⁰ m", "10⁻² m", "10⁻²⁴ m", "10⁻³ m"],
    correctIndex: 0,
    difficulty: "Easy",
    explanation: "Atoms are very tiny particles with diameters of about 10⁻¹⁰ m (0.1 nm)."
  },
  {
    unit: "Unit 5 - Atomic structure",
    question: "Which symbol represents a magnesium ion?",
    options: ["Mg<sup>+</sup>", "Mg<sup>2+</sup>", "Mg<sup>2-</sup>", "Mn<sup>2+</sup>"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Magnesium is in Group II, so it loses 2 electrons to form a Mg<sup>2+</sup> ion."
  },
  {
    unit: "Unit 5 - Atomic structure",
    question: "What is the mass number of an atom with 6 protons and 8 neutrons?",
    options: ["6", "8", "12", "14"],
    correctIndex: 3,
    difficulty: "Medium",
    explanation: "Mass number = Protons + Neutrons = 6 + 8 = 14."
  },
  {
    unit: "Unit 5 - Atomic structure",
    question: "Which of these represents an isotope of <sup>12</sup>C?",
    options: ["<sup>14</sup>N", "<sup>13</sup>C", "<sup>12</sup>C<sup>+</sup>", "<sup>12</sup>O"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "Isotopes are atoms of the same element (Carbon) with different mass numbers (12 vs 13)."
  },
  {
    unit: "Unit 5 - Atomic structure",
    question: "The electronic arrangement of a calcium atom is:",
    options: ["2, 8, 8, 2", "2, 8, 8, 1", "2, 8, 18, 2", "2, 8, 2"],
    correctIndex: 0,
    difficulty: "Medium",
    explanation: "Calcium (Atomic No. 20) fills shells as 2, 8, 8, 2."
  },
  {
    unit: "Unit 5 - Atomic structure",
    question: "Which subatomic particles have approximately the same mass?",
    options: ["Proton and Electron", "Electron and Neutron", "Proton and Neutron", "None"],
    correctIndex: 2,
    difficulty: "Easy",
    explanation: "Protons and neutrons have a relative mass of 1, while electrons are negligible (1/1840)."
    },
    {
    unit: "Unit 5 - Atomic structure",
    question: "What is the charge of a proton?",
    options: ["+1", "-1", "0", "+2"],
    correctIndex: 0,
    difficulty: "Easy",
    explanation: "Protons are positively charged (+1), electrons are negative (-1), and neutrons are neutral."
  },
  {
    unit: "Unit 5 - Atomic structure",
    question: "Which element has the atomic number 6?",
    options: ["Oxygen", "Carbon", "Nitrogen", "Boron"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Carbon (C) has atomic number 6."
  },
  {
    unit: "Unit 5 - Atomic structure",
    question: "What is the maximum number of electrons in the second shell?",
    options: ["2", "8", "18", "32"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "The maximum number of electrons is given by 2n². For n=2, 2(2)² = 8."
  },
  {
    unit: "Unit 5 - Atomic structure",
    question: "Isotopes of an element have different numbers of:",
    options: ["Protons", "Electrons", "Neutrons", "Shells"],
    correctIndex: 2,
    difficulty: "Easy",
    explanation: "Isotopes have the same number of protons but different numbers of neutrons."
  },

  // Unit 6: The Periodic Table
  {
    unit: "Unit 6 - The Periodic Table",
    question: "Which element is an Alkali Metal?",
    options: ["Ca", "K", "Fe", "Cl"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Potassium (K) is in Group I, the Alkali Metals."
  },
  {
    unit: "Unit 6 - The Periodic Table",
    question: "Which halogen is a solid at room temperature?",
    options: ["F<sub>2</sub>", "Cl<sub>2</sub>", "Br<sub>2</sub>", "I<sub>2</sub>"],
    correctIndex: 3,
    difficulty: "Medium",
    explanation: "Iodine (I<sub>2</sub>) is a solid; Bromine is liquid; Fluorine and Chlorine are gases."
  },
  {
    unit: "Unit 6 - The Periodic Table",
    question: "What is the formula of the oxide formed by Aluminium?",
    options: ["AlO", "Al<sub>2</sub>O<sub>3</sub>", "AlO<sub>2</sub>", "Al<sub>3</sub>O<sub>2</sub>"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "Al forms Al<sup>3+</sup>, O forms O<sup>2-</sup>. Balancing charges gives Al<sub>2</sub>O<sub>3</sub>."
  },
  {
    unit: "Unit 6 - The Periodic Table",
    question: "Which Period 3 element reacts vigorously with cold water?",
    options: ["Mg", "Al", "Na", "Si"],
    correctIndex: 2,
    difficulty: "Medium",
    explanation: "Sodium (Na) is a Group I metal and reacts vigorously with water."
  },
  {
    unit: "Unit 6 - The Periodic Table",
    question: "Noble gases are unreactive because:",
    options: ["They have a duplet/octet electronic arrangement", "They are gases", "They have low boiling points", "They have high density"],
    correctIndex: 0,
    difficulty: "Easy",
    explanation: "They have a full outermost shell (stable octet structure)."
  },
  {
    unit: "Unit 6 - The Periodic Table",
    question: "Which group contains the Alkaline Earth Metals?",
    options: ["Group I", "Group II", "Group VII", "Group 0"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Group II elements are called Alkaline Earth Metals (e.g., Mg, Ca)."
  },
  {
    unit: "Unit 6 - The Periodic Table",
    question: "Which element is a transition metal?",
    options: ["Calcium", "Iron", "Potassium", "Sulphur"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Iron (Fe) is a typical transition metal found between Group II and III."
  },
  {
    unit: "Unit 6 - The Periodic Table",
    question: "Which group contains the Halogens?",
    options: ["Group I", "Group II", "Group VII", "Group 0"],
    correctIndex: 2,
    difficulty: "Easy",
    explanation: "Group VII elements are known as Halogens."
  },
  {
    unit: "Unit 6 - The Periodic Table",
    question: "What color is Chlorine gas?",
    options: ["Pale yellow-green", "Red-brown", "Purple", "Colorless"],
    correctIndex: 0,
    difficulty: "Medium",
    explanation: "Chlorine is a pale yellow-green gas."
  },

  // Unit 7: Metallic and Ionic Bonding
  {
    unit: "Unit 7 - Metallic bonding and ionic bonding",
    question: "Which compound contains ionic bonds?",
    options: ["CO<sub>2</sub>", "NaCl", "H<sub>2</sub>O", "CH<sub>4</sub>"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "NaCl consists of metal Na<sup>+</sup> and non-metal Cl<sup>-</sup> ions."
  },
  {
    unit: "Unit 7 - Metallic bonding and ionic bonding",
    question: "What is the formula for Iron(III) sulphate?",
    options: ["FeSO<sub>4</sub>", "Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>", "Fe<sub>3</sub>(SO<sub>4</sub>)<sub>2</sub>", "Fe(SO<sub>4</sub>)<sub>2</sub>"],
    correctIndex: 1,
    difficulty: "Hard",
    explanation: "Iron(III) is Fe<sup>3+</sup>, Sulphate is SO<sub>4</sub><sup>2-</sup>. Cross multiply charges: Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>."
  },
  {
    unit: "Unit 7 - Metallic bonding and ionic bonding",
    question: "Which substance conducts electricity in solid state?",
    options: ["Cu(s)", "NaCl(s)", "S<sub>8</sub>(s)", "C(diamond)"],
    correctIndex: 0,
    difficulty: "Medium",
    explanation: "Copper (Cu) is a metal with delocalized electrons that can move."
  },
  {
    unit: "Unit 7 - Metallic bonding and ionic bonding",
    question: "Which statement best describes the formation of Lithium Fluoride (LiF)?",
    options: [
      "Electrons are shared equally between Li and F",
      "Li gains an electron from F",
      "Li transfers one electron to F to form ions",
      "F transfers one electron to Li to form ions"
    ],
    correctIndex: 2,
    difficulty: "Medium",
    explanation: (
      <div>
        <p className="mb-2">Ionic bonding involves the transfer of electrons. Li (2,1) loses 1 electron to F (2,7), forming Li<sup>+</sup> and F<sup>-</sup>.</p>
        <LiFDiagram />
      </div>
    )
  },
  {
    unit: "Unit 7 - Metallic bonding and ionic bonding",
    question: "Ammonium nitrate has the formula:",
    options: ["NH<sub>3</sub>NO<sub>3</sub>", "NH<sub>4</sub>NO<sub>3</sub>", "(NH<sub>4</sub>)<sub>2</sub>NO<sub>3</sub>", "NH<sub>4</sub>(NO<sub>3</sub>)<sub>2</sub>"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "Ammonium is NH<sub>4</sub><sup>+</sup>, Nitrate is NO<sub>3</sub><sup>-</sup>. 1:1 ratio."
  },
  {
    unit: "Unit 7 - Metallic bonding and ionic bonding",
    question: "In Magnesium Chloride (MgCl<sub>2</sub>), magnesium atom...",
    options: ["Gains 2 electrons", "Loses 1 electron", "Loses 2 electrons", "Shares 2 electrons"],
    correctIndex: 2,
    difficulty: "Medium",
    explanation: "Magnesium (Group II) loses 2 electrons to form Mg<sup>2+</sup>."
  },
  {
    unit: "Unit 7 - Metallic bonding and ionic bonding",
    question: "Ionic compounds usually have high melting points because:",
    options: ["They share electrons", "They have strong electrostatic forces between ions", "They are volatile", "They have weak intermolecular forces"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "Strong electrostatic attraction between oppositely charged ions requires high energy to break."
  },
  {
    unit: "Unit 7 - Metallic bonding and ionic bonding",
    question: "Which of the following is an ionic compound?",
    options: ["HCl", "MgO", "CO", "N<sub>2</sub>"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "MgO is formed from a metal (Mg) and a non-metal (O), characteristic of ionic bonding."
  },

  // Unit 8: Covalent Bonding
  {
    unit: "Unit 8 - Covalent bonding",
    question: "Which molecule has a double bond?",
    options: ["H<sub>2</sub>", "Cl<sub>2</sub>", "O<sub>2</sub>", "N<sub>2</sub>"],
    correctIndex: 2,
    difficulty: "Medium",
    explanation: "Oxygen (O=O) has a double covalent bond."
  },
  {
    unit: "Unit 8 - Covalent bonding",
    question: "What is the shape of NH<sub>3</sub>?",
    options: ["Tetrahedral", "Trigonal Pyramidal", "V-shaped", "Linear"],
    correctIndex: 1,
    difficulty: "Hard",
    explanation: "NH<sub>3</sub> has 3 bond pairs and 1 lone pair, forming a trigonal pyramidal shape."
  },
  {
    unit: "Unit 8 - Covalent bonding",
    question: "How many lone pairs are on the oxygen atom in water?",
    options: ["1", "2", "3", "0"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "Oxygen in water has 2 bond pairs and 2 lone pairs."
  },
  {
    unit: "Unit 8 - Covalent bonding",
    question: "Carbon dioxide (CO<sub>2</sub>) is:",
    options: ["Polar", "Non-polar", "Ionic", "Metallic"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "CO<sub>2</sub> is linear and symmetrical, so the bond dipoles cancel out."
  },
  {
    unit: "Unit 8 - Covalent bonding",
    question: "Which molecule contains a dative covalent bond?",
    options: ["H<sub>3</sub>O<sup>+</sup>", "CH<sub>4</sub>", "CO<sub>2</sub>", "HCl"],
    correctIndex: 0,
    difficulty: "Hard",
    explanation: "In H<sub>3</sub>O<sup>+</sup>, one H is bonded via a lone pair from Oxygen (dative bond)."
  },
  {
    unit: "Unit 8 - Covalent bonding",
    question: "Methane (CH<sub>4</sub>) has what shape?",
    options: ["Linear", "Tetrahedral", "V-shaped", "Trigonal Planar"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "Methane has 4 bond pairs and 0 lone pairs, forming a perfect tetrahedral shape."
  },
  {
    unit: "Unit 8 - Covalent bonding",
    question: "Which molecule contains a triple bond?",
    options: ["O<sub>2</sub>", "N<sub>2</sub>", "Cl<sub>2</sub>", "H<sub>2</sub>"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "Nitrogen (N≡N) has a triple covalent bond."
  },
  {
    unit: "Unit 8 - Covalent bonding",
    question: "Water (H<sub>2</sub>O) has a V-shaped structure because:",
    options: ["It has 2 bond pairs only", "It has 2 lone pairs repelling the bond pairs", "It is linear", "It is ionic"],
    correctIndex: 1,
    difficulty: "Hard",
    explanation: "The 2 lone pairs on Oxygen repel the 2 bond pairs, bending the shape to V-shape."
  },

  // Unit 9: Structures
  {
    unit: "Unit 9 - Structures and properties of substances",
    question: "Which substance consists of discrete molecules?",
    options: ["SiO<sub>2</sub>", "CO<sub>2</sub>", "NaCl", "C(graphite)"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "CO<sub>2</sub> is a simple molecular substance. Others are giant structures."
  },
  {
    unit: "Unit 9 - Structures and properties of substances",
    question: "Fullerenes (e.g. C<sub>60</sub>) are:",
    options: ["Giant Covalent", "Simple Molecular", "Ionic", "Metallic"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "C<sub>60</sub> molecules are simple molecules held by van der Waals' forces."
  },
  {
    unit: "Unit 9 - Structures and properties of substances",
    question: "Why does diamond have a high melting point?",
    options: ["Strong covalent bonds throughout", "Strong ionic bonds", "Strong metallic bonds", "Weak intermolecular forces"],
    correctIndex: 0,
    difficulty: "Easy",
    explanation: "Diamond is a giant covalent structure requiring lots of energy to break the strong C-C bonds."
  },
  {
    unit: "Unit 9 - Structures and properties of substances",
    question: "Which is a property of simple molecular substances?",
    options: ["Conducts electricity", "High boiling point", "Low melting point", "Hard and brittle"],
    correctIndex: 2,
    difficulty: "Easy",
    explanation: "Weak intermolecular forces require little energy to overcome."
  },
  {
    unit: "Unit 9 - Structures and properties of substances",
    question: "Graphite is used as an electrode because:",
    options: ["It is cheap", "It has delocalized electrons", "It dissolves in water", "It is an insulator"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "The delocalized electrons in graphite can move and carry charge."
  },
  {
    unit: "Unit 9 - Structures and properties of substances",
    question: "Which of these is a giant covalent structure?",
    options: ["Silicon Dioxide", "Carbon Dioxide", "Sulphur Dioxide", "Nitrogen Dioxide"],
    correctIndex: 0,
    difficulty: "Medium",
    explanation: "Silicon Dioxide (SiO<sub>2</sub>) forms a giant covalent network like diamond."
    },
  {
    unit: "Unit 9 - Structures and properties of substances",
    question: "Which substance is a good conductor of electricity?",
    options: ["Diamond", "Iodine", "Copper", "Sulphur"],
    correctIndex: 2,
    difficulty: "Easy",
    explanation: "Copper has delocalized electrons that allow it to conduct electricity."
  },
  {
    unit: "Unit 9 - Structures and properties of substances",
    question: "Which allotrope of carbon is used in drill bits?",
    options: ["Graphite", "Diamond", "Fullerene", "Graphene"],
    correctIndex: 1,
    difficulty: "Medium",
    explanation: "Diamond is extremely hard due to its giant covalent structure."
  },

    // Unit 1: Planet Earth
  {
    unit: "Unit 1 - Planet Earth",
    question: "Which gas is the most abundant in the atmosphere?",
    options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Argon"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Nitrogen makes up about 78% of the Earth's atmosphere."
  },
  {
    unit: "Unit 1 - Planet Earth",
    question: "Which method is used to obtain oxygen from liquid air?",
    options: ["Fractional Distillation", "Filtration", "Evaporation", "Electrolysis"],
    correctIndex: 0,
    difficulty: "Medium",
    explanation: "Fractional distillation separates gases based on their different boiling points."
  },
  {
    unit: "Unit 1 - Planet Earth",
    question: "Which test confirms the presence of Oxygen?",
    options: ["Turns limewater milky", "Relights a glowing splint", "Makes a 'pop' sound", "Bleaches litmus paper"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Oxygen supports combustion and will relight a glowing splint."
  },
  {
    unit: "Unit 1 - Planet Earth",
    question: "Which process removes solid impurities from water?",
    options: ["Distillation", "Filtration", "Chlorination", "Evaporation"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Filtration removes insoluble solid particles from a liquid."
  },

  // Unit 2: Microscopic World I
  {
    unit: "Unit 2 - Microscopic World I",
    question: "Water (H₂O) is best classified as a:",
    options: ["Element", "Compound", "Mixture", "Atom"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Water is a compound made of hydrogen and oxygen chemically bonded together."
  },
  {
    unit: "Unit 2 - Microscopic World I",
    question: "Which of the following is a mixture?",
    options: ["Air", "Distilled Water", "Sodium Chloride", "Iron"],
    correctIndex: 0,
    difficulty: "Easy",
    explanation: "Air is a mixture of gases (nitrogen, oxygen, argon, etc.) not chemically bonded."
  },
  {
    unit: "Unit 2 - Microscopic World I",
    question: "The atomic number represents the number of:",
    options: ["Neutrons", "Protons", "Electrons + Protons", "Neutrons + Protons"],
    correctIndex: 1,
    difficulty: "Easy",
    explanation: "Atomic number is defined as the number of protons in the nucleus."
  },
  {
    unit: "Unit 2 - Microscopic World I",
    question: "Which of these is an element?",
    options: ["Water", "Carbon Dioxide", "Gold", "Bronze"],
    correctIndex: 2,
    difficulty: "Easy",
    explanation: "Gold (Au) is an element found on the Periodic Table. Bronze is an alloy (mixture)."
  },
  {
    unit: "Unit 2 - Microscopic World I",
    question: "The chemical symbol for Potassium is:",
    options: ["P", "Po", "K", "Pt"],
    correctIndex: 2,
    difficulty: "Easy",
    explanation: "The symbol for Potassium is K (from Latin 'Kalium')."
  }
];
(function (global) {
  'use strict';

  const MathCinema = (global.MathCinema = global.MathCinema || {});

  /**
   * Ten Movements of Mathematics — 150 seconds total (02:30).
   * Each movement carries its visual theme, musical scale, captions,
   * formal symbolic formulas, and algorithmic logic steps.
   */
  const CHAPTERS = [
    {
      id: 'foundations',
      num: 'I',
      shortTitle: 'Foundations',
      title: 'Foundations & Logic',
      era: 'Set Theory · First-Order Logic · Gödel',
      tag: 'ZFC / FOL',
      diagramTitle: 'TRUTH TABLE & DEDUCTION TREE',
      accent: '#6ee7f9',
      accent2: '#818cf8',
      start: 0,
      end: 14,
      music: { root: 220, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], mood: 'crystalline' },
      captions: [
        [0, 4.6, 'In the beginning, mathematics asks for nothing at all — only the Empty Set, ∅.'],
        [4.6, 9.4, 'From sets and axioms, deductive inference builds vast universes of provable truth.'],
        [9.4, 14, 'Yet Gödel proved that beyond every consistent formal system, deeper truths still shimmer.']
      ],
      formulas: [
        '∅ = { x | x ≠ x }   ⇒   0 = ∅,  1 = {∅},  2 = {∅, {∅}}',
        '(P → Q) ∧ P  ⊢  Q      (Modus Ponens)',
        '∀T (Consistent(T) ⇒ ∃G : T ⊬ G ∧ T ⊬ ¬G)'
      ],
      explanations: [
        'Von Neumann ordinals construct every natural number recursively out of nothingness.',
        'Formal proof trees chain tautologies and axioms into airtight mathematical theorems.',
        'Gödel’s First Incompleteness Theorem reveals the boundary between syntax and truth.'
      ],
      code: [
        'axiom EmptySet: ∃E ∀x (x ∉ E)',
        'def ordinal(n): return ∅ if n==0 else {0..n-1}',
        'infer(P → Q, P) ──▶ Q  [valid = ⊤]',
        'encode(G) ≡ "G is unprovable in T"  // Gödel'
      ]
    },
    {
      id: 'number-theory',
      num: 'II',
      shortTitle: 'Number Theory',
      title: 'Number Theory & Primes',
      era: 'Primes · Modular Rings · Zeta Function',
      tag: 'ℤ / ℙ / ζ(s)',
      diagramTitle: 'PRIME COUNTING π(N) vs N/ln(N)',
      accent: '#fbbf24',
      accent2: '#f97316',
      start: 14,
      end: 29,
      music: { root: 246.94, ratios: [1, 1.125, 1.333, 1.5, 1.6875, 2], mood: 'harmonic' },
      captions: [
        [14, 19, 'From pure counting emerge the primes — the indivisible atoms of every integer.'],
        [19, 24, 'Wrap numbers on a spiral or modular circle, and hidden constellations leap from chaos.'],
        [24, 29, 'Riemann’s zeta function turns the primes into music along the critical line Re(s) = ½.']
      ],
      formulas: [
        'n = p₁^{a₁} · p₂^{a₂} · … · pₖ^{aₖ}   (Unique Factorization)',
        'a ≡ b (mod m)   ⇔   m | (a − b)',
        'ζ(s) = ∑_{n=1}^∞ n^{-s} = ∏_{p ∈ ℙ} (1 − p^{-s})^{-1}'
      ],
      explanations: [
        'Every integer > 1 decomposes uniquely into a product of prime powers.',
        'Modular multiplication wraps ℤ/mℤ into luminous envelope curves (cardioids & nephroids).',
        'Euler’s product formula links continuous complex analysis directly to prime numbers.'
      ],
      code: [
        'sieve[2..N] = mark_multiples(p)  // Eratosthenes',
        'ulam_spiral(n) → (x, y) if isPrime(n): glow()',
        'arc(k → (m·k) mod N)  // modular multiplication',
        'ζ(½ + it) = 0  // non-trivial zeros encode primes'
      ]
    },
    {
      id: 'algebra',
      num: 'III',
      shortTitle: 'Algebra',
      title: 'Abstract Algebra & Symmetry',
      era: 'Groups · Rings · Fields · Galois',
      tag: '(G, ∘)',
      diagramTitle: 'CAYLEY MULTIPLICATION TABLE (D₆)',
      accent: '#c084fc',
      accent2: '#ec4899',
      start: 29,
      end: 44,
      music: { root: 261.63, ratios: [1, 1.2, 1.333, 1.5, 1.8, 2], mood: 'symmetric' },
      captions: [
        [29, 34, 'Algebra steps beyond numbers to study pure structure — operations and symmetries.'],
        [34, 39, 'Every rotation and reflection of a crystal forms a closed Group with an exact Cayley table.'],
        [39, 44, 'Galois revealed that polynomial roots dance in symmetric orbits, unifying equations and geometry.']
      ],
      formulas: [
        '∀a,b,c ∈ G : (a∘b)∘c = a∘(b∘c),  ∃e,  ∀a ∃a⁻¹',
        'Dₙ = ⟨ r, s | rⁿ = s² = e,  srs = r⁻¹ ⟩',
        'ωₖ = e^{2πik/n}   ⇒   Gal(ℚ(ωₙ)/ℚ) ≅ (ℤ/nℤ)×'
      ],
      explanations: [
        'Four simple axioms — closure, associativity, identity, inverse — govern all symmetry in nature.',
        'The dihedral group D₆ encodes all 12 symmetries of a hexagon via rotation r and reflection s.',
        'Roots of unity partition the circle into algebraic field extensions with exact permutation groups.'
      ],
      code: [
        'G = DihedralGroup(n=6)   // |G| = 12 elements',
        'apply(gᵢ, gⱼ) → lookup CayleyTable[i][j]',
        'orbit(x) = { g·x | g ∈ G }  // Burnside / Lagrange',
        'permute_roots(ωₖ → ω_{(a·k) mod n})  // Galois'
      ]
    },
    {
      id: 'linear-algebra',
      num: 'IV',
      shortTitle: 'Linear Algebra',
      title: 'Linear Algebra & Spaces',
      era: 'Matrices · Eigenvalues · SVD',
      tag: 'Ax = λx',
      diagramTitle: 'EIGENSPACE & CHARACTERISTIC PLANE',
      accent: '#38bdf8',
      accent2: '#2dd4bf',
      start: 44,
      end: 59,
      music: { root: 293.66, ratios: [1, 1.125, 1.25, 1.5, 1.75, 2], mood: 'resonant' },
      captions: [
        [44, 49, 'Linear algebra bends entire vector spaces with matrices — stretching, shearing, and rotating grids.'],
        [49, 54, 'Through every linear storm, eigenvectors hold their line — scaled only by their eigenvalue λ.'],
        [54, 59, 'Singular Value Decomposition reveals every transformation as rotation, stretch, and rotation again.']
      ],
      formulas: [
        'T(αu + βv) = αT(u) + βT(v)   ⇔   v ↦ A·v',
        'A·v = λ·v   ⇔   det(A − λI) = 0',
        'A = U · Σ · Vᵀ     (Area scale = |det(A)|)'
      ],
      explanations: [
        'Linear maps preserve gridlines and the origin; columns of A show where basis vectors î and ĵ land.',
        'Eigenvectors remain invariant in direction; eigenvalues measure pure expansion or contraction.',
        'The determinant equals the signed area of the transformed unit square.'
      ],
      code: [
        'A(t) = [[a, b], [c, d]]  // evolving 2×2 operator',
        'v′ = A · v   for each grid point v ∈ ℝ²',
        'λ₁,₂ = (tr(A) ± √(tr(A)² − 4·det(A))) / 2',
        'ellipse = A · { (cos θ, sin θ) }  // SVD image'
      ]
    },
    {
      id: 'geometry',
      num: 'V',
      shortTitle: 'Geometry',
      title: 'Euclidean & Non-Euclidean Geometry',
      era: 'Euclid · Gauss · Hyperbolic Space',
      tag: 'K ⋚ 0',
      diagramTitle: 'CURVATURE K & TRIANGLE ANGLE SUM',
      accent: '#34d399',
      accent2: '#a3e635',
      start: 59,
      end: 74,
      music: { root: 329.63, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], mood: 'golden' },
      captions: [
        [59, 64, 'Geometry began with compass and straightedge: flat planes where triangles sum to 180 degrees.'],
        [64, 69, 'Drop Euclid’s parallel postulate, and space curves — positively into spheres where parallels collide.'],
        [69, 74, 'Curve space negatively, and an infinite hyperbolic world blooms inside Poincaré’s disk.']
      ],
      formulas: [
        'K = 0 :  a² + b² = c²,   α + β + γ = 180°',
        'K > 0 :  α + β + γ = 180° + K·Area  (Spherical)',
        'K < 0 :  ds² = 4(dx² + dy²) / (1 − x² − y²)²'
      ],
      explanations: [
        'In flat Euclidean space (K = 0), parallel lines remain equidistant forever.',
        'On a sphere of positive curvature (K > 0), geodesics are great circles and triangles bloat past 180°.',
        'In the Poincaré disk (K < 0), infinitely many parallels pass through a point and geodesics are orthogonal arcs.'
      ],
      code: [
        'K(t) = interpolate(0 → +1 → -1)  // curvature',
        'angle_sum = π + K · Area(△)  // Gauss–Bonnet',
        'geodesic_hyperbolic(z₁, z₂) → orthogonal_arc()',
        'tessellate_poincare(p=7, q=3)  // {7,3} tiling'
      ]
    },
    {
      id: 'analysis',
      num: 'VI',
      shortTitle: 'Calculus & Analysis',
      title: 'Calculus & Harmonic Analysis',
      era: 'Limits · Integrals · Fourier Series',
      tag: '∫ d/dx',
      diagramTitle: 'FOURIER HARMONIC SPECTRUM |cₖ|',
      accent: '#60a5fa',
      accent2: '#22d3ee',
      start: 74,
      end: 89,
      music: { root: 293.66, ratios: [1, 1.25, 1.333, 1.5, 1.875, 2], mood: 'flowing' },
      captions: [
        [74, 79, 'Calculus tamed the infinite — measuring instantaneous slope and summing infinitely thin slices.'],
        [79, 84, 'The Fundamental Theorem reveals differentiation and integration as mirror opposites.'],
        [84, 89, 'Fourier’s insight decomposes any motion or wave into a symphony of spinning circles.']
      ],
      formulas: [
        'f′(x) = lim_{h→0} (f(x+h) − f(x)) / h',
        '∫_a^b f′(x) dx = f(b) − f(a)   (FTC)',
        'f(t) = ∑_{k=-N}^{N} cₖ · e^{i k ω t}   (Fourier)'
      ],
      explanations: [
        'As slice width Δx → 0, discrete Riemann rectangles lock onto the exact continuous integral.',
        'The tangent slope measures local rate of change, dual to global accumulation.',
        'Every periodic curve is built by chaining rotating complex exponentials at integer harmonics.'
      ],
      code: [
        'RiemannSum(n) = ∑ f(xᵢ)·Δx   as n: 4 → 96',
        'slope = (f(x + h) - f(x - h)) / (2h)',
        'z(t) = ∑ cₖ · exp(i · k · ω · t)  // epicycles',
        'error = |∫f − RiemannSum(n)| → O(1/n²)'
      ]
    },
    {
      id: 'topology',
      num: 'VII',
      shortTitle: 'Topology',
      title: 'Topology & Manifolds',
      era: 'Homeomorphism · Genus · Non-Orientability',
      tag: 'χ = 2−2g',
      diagramTitle: 'TOPOLOGICAL INVARIANTS & HOMOLOGY',
      accent: '#f472b6',
      accent2: '#a855f7',
      start: 89,
      end: 104,
      music: { root: 220, ratios: [1, 1.2, 1.414, 1.5, 1.8, 2], mood: 'ethereal' },
      captions: [
        [89, 94, 'Topology discards rulers and angles — asking what endures when space bends like rubber.'],
        [94, 99, 'Holes cannot be erased smoothly: a sphere has genus zero, while a torus carries genus one.'],
        [99, 104, 'Twist a strip half a turn and glue — the Möbius band has only one side and one boundary.']
      ],
      formulas: [
        'χ(M) = V − E + F = 2 − 2g   (Euler Characteristic)',
        'β = (β₀, β₁, β₂) :  S² → (1,0,1),  T² → (1,2,1)',
        'Möbius(u,v) = ((R + v cos ½u)cos u, (R + v cos ½u)sin u, v sin ½u)'
      ],
      explanations: [
        'Continuous deformations (homeomorphisms) preserve Euler characteristic χ and Betti numbers βₖ.',
        'A torus T² = S¹ × S¹ has two independent non-contractible loops (β₁ = 2).',
        'Walking once around a Möbius strip reverses your orientation — a single-sided manifold.'
      ],
      code: [
        'morph(mesh, t): S² (g=0) ──▶ T² (g=1) ──▶ Möbius',
        'compute_euler(): χ = V - E + F  // invariant!',
        'betti_numbers(T²) = (1 comp, 2 loops, 1 void)',
        'trace_normal(u: 0 → 2π) ⇒ n(2π) = −n(0)'
      ]
    },
    {
      id: 'probability',
      num: 'VIII',
      shortTitle: 'Probability',
      title: 'Probability, Statistics & Information',
      era: 'Central Limit · Bayes · Shannon Entropy',
      tag: 'P(A|B) / H',
      diagramTitle: 'LLN CONVERGENCE & BAYESIAN UPDATE',
      accent: '#2dd4bf',
      accent2: '#38bdf8',
      start: 104,
      end: 118,
      music: { root: 261.63, ratios: [1, 1.125, 1.25, 1.5, 1.667, 2], mood: 'stochastic' },
      captions: [
        [104, 108.8, 'Probability confronts uncertainty — turning single unpredictable coin flips into collective law.'],
        [108.8, 113.5, 'Drop hundreds of particles through random pegs, and the universal Bell Curve rises from noise.'],
        [113.5, 118, 'Bayes updates belief with evidence, while Shannon measures the exact bits of surprise: Entropy.']
      ],
      formulas: [
        '(∑ Xᵢ − nμ) / (σ√n)  →ᵈ  𝒩(0, 1)   (Central Limit)',
        'P(H | E) = P(E | H) · P(H) / P(E)   (Bayes)',
        'H(X) = − ∑ p(x) log₂ p(x)   (Shannon Entropy)'
      ],
      explanations: [
        'Independent random paths sum to a Binomial distribution that converges smoothly to the Gaussian.',
        'Bayesian inference multiplies prior belief by likelihood to obtain the posterior distribution.',
        'Entropy quantifies average information content in bits — maximized when outcomes are uniform.'
      ],
      code: [
        'for ball in stream: bin += bernoulli(p = 0.5)',
        'hist[bin]++  // empirical binomial counts',
        'fit_gaussian(μ, σ) ≈ exp(−(x−μ)² / 2σ²) / √2πσ',
        'H = −∑ pᵢ · log₂(pᵢ)   // bits of uncertainty'
      ]
    },
    {
      id: 'chaos-computation',
      num: 'IX',
      shortTitle: 'Chaos & Compute',
      title: 'Chaos, Fractals & Computation',
      era: 'Lorenz · Mandelbrot · Graphs · Turing',
      tag: 'dx/dt / δ(q,s)',
      diagramTitle: 'LOGISTIC BIFURCATION  xₙ₊₁ = r·xₙ(1−xₙ)',
      accent: '#fb7185',
      accent2: '#fb923c',
      start: 118,
      end: 133,
      music: { root: 246.94, ratios: [1, 1.125, 1.333, 1.5, 1.75, 2], mood: 'kinetic' },
      captions: [
        [118, 123, 'Even deterministic equations can birth chaos — where an infinitesimal nudge reshapes destiny.'],
        [123, 128, 'Lorenz’s butterfly and Mandelbrot’s boundary reveal infinite self-similar complexity from tiny rules.'],
        [128, 133, 'Discrete graphs and Turing machines turn mathematical proof itself into universal computation.']
      ],
      formulas: [
        'ẋ = σ(y−x),   ẏ = x(ρ−z)−y,   ż = xy−βz   (Lorenz)',
        'zₙ₊₁ = zₙ² + c      (Mandelbrot / Julia Iteration)',
        'δ : Q × Γ → Q × Γ × {L, R}   (Turing Machine)'
      ],
      explanations: [
        'Two Lorenz orbits starting 10⁻⁴ apart separate exponentially at Lyapunov rate λ ≈ 0.906.',
        'Iterating z² + c partitions the complex plane into bounded fractal attractors and escape orbits.',
        'A finite state transition table δ reading and writing a tape computes any decidable algorithm.'
      ],
      code: [
        'rk4_step(r₁, dt); rk4_step(r₂, dt)  // Δr₀ = 1e-4',
        'lyapunov ≈ ln(‖r₁ − r₂‖ / Δr₀) / t',
        'iterate z = z² + c until |z| > 2  // Julia set',
        '(q, sym) → δ(q, sym)  // universal tape step'
      ]
    },
    {
      id: 'category-unity',
      num: 'X',
      shortTitle: 'Grand Unity',
      title: 'Category Theory & The Family Tree',
      era: 'Functors · Natural Transformations · Unity',
      tag: 'F : 𝒞 → 𝒟',
      diagramTitle: 'COMMUTATIVE FUNCTOR DIAGRAM',
      accent: '#fde047',
      accent2: '#6ee7f9',
      start: 133,
      end: 150,
      music: { root: 220, ratios: [1, 1.25, 1.5, 1.875, 2, 2.5], mood: 'finale' },
      captions: [
        [133, 138.5, 'At the summit sits Category Theory — the mathematics of mathematics, mapping worlds to worlds.'],
        [138.5, 144.2, 'Functors weave bridges across every branch: Algebraic Topology, Analytic Number Theory, Information Geometry.'],
        [144.2, 150, 'Logic, Number, Structure, Space, Change, Chance, and Computation — one unbroken family of human thought.']
      ],
      formulas: [
        'F(g ∘ f) = F(g) ∘ F(f),    F(id_A) = id_{F(A)}',
        'η_B ∘ F(f) = G(f) ∘ η_A    (Naturality Square)',
        'Nat(Hom(A, −), F) ≅ F(A)    (Yoneda Lemma)'
      ],
      explanations: [
        'Functors preserve composition and identity, translating theorems from one branch into another.',
        'Natural transformations compare functors smoothly via commutative diagrams.',
        'Every branch of mathematics illuminates every other — one living family, infinite worlds.'
      ],
      code: [
        'Obj(ℳ) = {Logic, Number, Algebra, Linear, Geom, …}',
        'Functor π₁ : Topology ──▶ Algebra  (Fundamental Grp)',
        'Functor ζ  : Number   ──▶ Analysis (Analytic NT)',
        'assert( η_B ∘ F(f) == G(f) ∘ η_A ) // commutes ✓'
      ]
    }
  ];

  const TOTAL_DURATION = CHAPTERS[CHAPTERS.length - 1].end;

  function getChapterAt(time) {
    const t = Math.max(0, Math.min(TOTAL_DURATION - 0.0001, time));
    for (let i = 0; i < CHAPTERS.length; i++) {
      if (t >= CHAPTERS[i].start && t < CHAPTERS[i].end) {
        return { chapter: CHAPTERS[i], index: i, localT: t - CHAPTERS[i].start, progress: (t - CHAPTERS[i].start) / (CHAPTERS[i].end - CHAPTERS[i].start) };
      }
    }
    const last = CHAPTERS[CHAPTERS.length - 1];
    return { chapter: last, index: CHAPTERS.length - 1, localT: last.end - last.start, progress: 1 };
  }

  function getCaptionAt(chapter, time) {
    for (let i = 0; i < chapter.captions.length; i++) {
      const [s, e, text] = chapter.captions[i];
      if (time >= s && time <= e) return text;
    }
    return chapter.captions[chapter.captions.length - 1][2];
  }

  MathCinema.CHAPTERS = CHAPTERS;
  MathCinema.TOTAL_DURATION = TOTAL_DURATION;
  MathCinema.getChapterAt = getChapterAt;
  MathCinema.getCaptionAt = getCaptionAt;
})(window);

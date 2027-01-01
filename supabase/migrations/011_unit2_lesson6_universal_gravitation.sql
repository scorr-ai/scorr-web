-- Migration 011: Ensure Unit 2 Lesson 6 (2.6 Universal Gravitation & Orbits),
-- its 5 quick-check problems, and 1 original FRQ exist in DB.
-- Idempotent: safe to run even if 008 from scorr-admin was already executed.

-- Ensure ON CONFLICT (unit_id, order_num) has a unique index target
CREATE UNIQUE INDEX IF NOT EXISTS lessons_unit_id_order_num_idx
  ON public.lessons (unit_id, order_num);

DO $do$
DECLARE
  v_unit_id uuid;
  v_lesson_id uuid;
BEGIN
  SELECT u.id INTO v_unit_id
  FROM public.units u
  JOIN public.subjects s ON s.id = u.subject_id
  WHERE s.slug = 'ap-physics-1'
    AND u.order_num = 2
  LIMIT 1;

  IF v_unit_id IS NULL THEN
    RAISE EXCEPTION 'Unit 2 for ap-physics-1 not found';
  END IF;

  INSERT INTO public.lessons (
    unit_id,
    title,
    ap_topic,
    concept_note,
    sim_type,
    estimated_minutes,
    xp_reward,
    order_num
  )
  VALUES (
    v_unit_id,
    'Universal Gravitation & Orbits',
    '2.6',
    $md$# Universal Gravitation & Orbits
**AP Physics 1 — Unit 2: Force & Translational Dynamics | College Board Topic 2.6**

Gravity is not just a constant $mg$ near Earth's surface. Every pair of masses in the universe pulls on each other with an attractive force that weakens rapidly with distance. That same force keeps satellites, moons, and planets in orbit.

By the end of this lesson you will be able to:
- Apply Newton's Law of Universal Gravitation ($F_g = \frac{G m_1 m_2}{r^2}$) using **center-to-center** distance $r$
- Calculate gravitational field strength $g = \frac{GM}{r^2}$ at any distance from a planet
- Analyze circular orbits by setting gravity equal to centripetal force ($\frac{GMm}{r^2} = \frac{mv^2}{r}$)

---

## Newton's Law of Universal Gravitation

$$F_g = \frac{G m_1 m_2}{r^2}$$

- $r$ is measured **center-to-center** ($r = R + h$), never surface-to-surface.
- Doubling $r$ reduces $F_g$ to $\frac{1}{4}$ of its original value.

---

## Gravitational Field Strength ($g$) & Circular Orbits

$$g = \frac{GM}{r^2} \qquad \frac{GMm}{r^2} = \frac{mv^2}{r} \implies v_{\text{orbit}} = \sqrt{\frac{GM}{r}}$$

- Satellite mass $m$ cancels out of orbital speed!
- Higher orbit (larger $r$) means slower orbital speed and a longer period.$md$,
    NULL,
    18,
    25,
    6
  )
  ON CONFLICT (unit_id, order_num) DO UPDATE
  SET title = EXCLUDED.title,
      ap_topic = EXCLUDED.ap_topic,
      concept_note = EXCLUDED.concept_note,
      sim_type = EXCLUDED.sim_type,
      estimated_minutes = EXCLUDED.estimated_minutes,
      xp_reward = EXCLUDED.xp_reward
  RETURNING id INTO v_lesson_id;

  UPDATE public.units
  SET total_lessons = GREATEST(COALESCE(total_lessons, 0), 6)
  WHERE id = v_unit_id;

  WITH seed_problems (question, options, correct_index, explanation, difficulty, concept, hints, mistake_type) AS (
    VALUES
      (
        'Two asteroids of masses M and 2M are separated by a center-to-center distance d and exert a gravitational force F on each other. If the distance between their centers is doubled to 2d, what is the new gravitational force between them?',
        '["F / 4", "F / 2", "2F", "4F"]'::jsonb,
        0,
        'Newton''s Law of Universal Gravitation follows an inverse-square relationship: F_g = G m1 m2 / r². Doubling r changes r² by a factor of 2² = 4, so the force becomes F / 4.',
        1,
        'inverse-square law',
        '["Look at how r appears in F_g = G m1 m2 / r².", "Replace r with 2r in the denominator: (2r)² = 4r²."]'::jsonb,
        'Linear distance scaling: divided by 2 instead of 2² = 4'
      ),
      (
        'At the surface of a planet of radius R, the gravitational field strength is g₀. What is the gravitational field strength at an altitude of 2R above the planet''s surface?',
        '["g₀ / 2", "g₀ / 3", "g₀ / 4", "g₀ / 9"]'::jsonb,
        3,
        'Center-to-center distance is r = R + altitude = R + 2R = 3R. Since g = GM / r², tripling r reduces g by a factor of 3² = 9, giving g₀ / 9.',
        2,
        'gravitational field altitude',
        '["Distance r is measured from the planet''s center, not its surface.", "Add the planet''s radius R to the altitude 2R to get r = 3R, then square it."]'::jsonb,
        'Altitude trap: plugged altitude 2R into r instead of R + 2R = 3R'
      ),
      (
        'Satellite A (mass m) and Satellite B (mass 3m) orbit the same planet in circular orbits of identical radius r. How does the orbital speed v_B of Satellite B compare to v_A?',
        '["v_B = v_A / 3", "v_B = v_A / √3", "v_B = v_A", "v_B = 3 v_A"]'::jsonb,
        2,
        'Setting gravity equal to centripetal force gives G M m / r² = m v² / r. The satellite mass m cancels out, leaving v = √(GM / r), so both satellites have the same orbital speed.',
        2,
        'orbital speed mass independence',
        '["Set gravitational force equal to centripetal force: GMm/r² = mv²/r.", "Notice which mass cancels from both sides of the equation."]'::jsonb,
        'Orbit mass trap: thought heavier satellites need a different orbital speed'
      ),
      (
        'A planet has twice Earth''s mass (2M_E) and twice Earth''s radius (2R_E). How does the surface gravitational field strength g_p on this planet compare to Earth''s surface g_E?',
        '["g_p = g_E / 2", "g_p = g_E", "g_p = 2 g_E", "g_p = 4 g_E"]'::jsonb,
        0,
        'g = GM / R². Multiplying M by 2 and R by 2 gives g_p = G(2M_E) / (2R_E)² = (2 / 4) g_E = g_E / 2.',
        2,
        'planetary surface gravity',
        '["Write the ratio g_p / g_E using g = GM / R².", "Numerator scales by 2 (from 2M_E) and denominator scales by 2² = 4 (from 2R_E)."]'::jsonb,
        'Forgot to square the radius factor in g = GM/R²'
      ),
      (
        'Astronauts aboard a space station in a circular orbit 400 km above Earth appear weightless primarily because:',
        '["Earth''s gravitational field is zero at that altitude", "Both the astronauts and the station are in continuous free fall toward Earth", "Centrifugal force pushes them outward to cancel gravity", "Air resistance balances Earth''s gravitational pull"]'::jsonb,
        1,
        'At 400 km altitude, Earth''s gravity is still ~89% as strong as on the surface. Astronauts feel weightless because both they and the station accelerate downward together at g in continuous free fall, so the normal force between them is zero.',
        1,
        'apparent weightlessness in orbit',
        '["Check if gravity is actually zero at 400 km — if it were, the station would fly off in a straight line.", "Apparent weight is the normal force; what happens to normal force when floor and person fall at the same acceleration?"]'::jsonb,
        'Zero-gravity misconception: confused zero normal force with zero gravity'
      )
  )
  INSERT INTO public.problems (
    lesson_id,
    question,
    options,
    correct_index,
    explanation,
    difficulty,
    concept,
    hints,
    mistake_type
  )
  SELECT
    v_lesson_id,
    s.question,
    s.options,
    s.correct_index,
    s.explanation,
    s.difficulty,
    s.concept,
    s.hints,
    s.mistake_type
  FROM seed_problems s
  WHERE NOT EXISTS (
    SELECT 1 FROM public.problems p
    WHERE p.lesson_id = v_lesson_id
      AND p.question = s.question
  );

  UPDATE public.past_exam_questions
  SET year = 2026,
      exam_type = 'Scorr Practice FRQ',
      question_ref = 'Practice FRQ 1, Part (a)-(b)'
  WHERE lesson_id = v_lesson_id
    AND question_ref = 'Free Response Q2, Part (a)-(b)';

  IF NOT EXISTS (SELECT 1 FROM public.past_exam_questions WHERE lesson_id = v_lesson_id) THEN
    INSERT INTO public.past_exam_questions (
      lesson_id,
      year,
      exam_type,
      question_ref,
      points,
      difficulty,
      question_text,
      rubric
    )
    VALUES (
      v_lesson_id,
      2026,
      'Scorr Practice FRQ',
      'Practice FRQ 1, Part (a)-(b)',
      4,
      'medium',
      'A weather satellite of mass m orbits a planet of mass M and radius R in a circular orbit at an altitude h = 2R above the planet''s surface.
(a) Determine the gravitational field strength g_orbit at the satellite''s orbit in terms of the surface gravitational field strength g_0.
(b) Suppose the satellite is replaced by a second probe of mass 3m in the same circular orbit of radius r = 3R. Does the new probe move faster, slower, or at the same orbital speed? Justify your answer with an equation.',
      '[
        {"criterion": "Uses center-to-center distance r = R + 2R = 3R", "points": 1},
        {"criterion": "Applies inverse-square law g = GM/r^2 to find g_orbit = g_0 / 9", "points": 1},
        {"criterion": "Sets GMm/r^2 = mv^2/r and cancels satellite mass m", "points": 1},
        {"criterion": "Concludes same orbital speed v = sqrt(GM/r) independent of satellite mass", "points": 1}
      ]'::jsonb
    );
  END IF;
END $do$;

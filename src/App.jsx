import { useEffect, useState } from 'react'
import './App.css'

const DEFAULT_MODEL_ID = import.meta.env.VITE_HF_MODEL_ID || 'google/flan-t5-large'
const DEFAULT_API_KEY = import.meta.env.VITE_HF_API_KEY || ''
const STORAGE_KEYS = {
  modelId: 'taskPlanner.hfModelId',
  apiKey: 'taskPlanner.hfApiKey',
}

const readStorage = (key, fallback) => {
  if (typeof window === 'undefined') {
    return fallback
  }
  try {
    const stored = window.localStorage.getItem(key)
    return stored ?? fallback
  } catch (error) {
    return fallback
  }
}

const writeStorage = (key, value) => {
  if (typeof window === 'undefined') {
    return
  }
  try {
    if (!value) {
      window.localStorage.removeItem(key)
      return
    }
    window.localStorage.setItem(key, value)
  } catch (error) {
    return
  }
}

const TASK_TEMPLATES = [
  {
    id: 'pasta',
    title: 'Pasta with quick tomato sauce',
    keywords: ['pasta', 'spaghetti', 'noodle', 'noodles', 'marinara', 'tomato sauce'],
    duration: '45-60 min',
    difficulty: 'Easy',
    focus: 'Flavor and timing',
    tools: ['Large pot', 'Skillet', 'Knife', 'Cutting board', 'Colander'],
    shoppingList: [
      'Pasta (spaghetti or penne)',
      'Olive oil',
      '1 onion',
      '3-4 garlic cloves',
      'Crushed tomatoes (1 can)',
      'Tomato paste (optional)',
      'Fresh basil or dried oregano',
      'Parmesan',
      'Salt and black pepper',
      'Red chili flakes (optional)',
    ],
    deliverables: ['Pasta ready to serve', 'Leftover sauce stored'],
    steps: [
      {
        title: 'Plan the dish',
        detail: 'Decide servings and check the pantry for staples.',
        time: '5 min',
      },
      {
        title: 'Buy the ingredients',
        detail: 'Pick up pasta, tomatoes, herbs, and cheese.',
        time: '15-20 min',
      },
      {
        title: 'Prep ingredients',
        detail: 'Dice onion, mince garlic, and grate the parmesan.',
        time: '10 min',
      },
      {
        title: 'Start the sauce',
        detail: 'Saute onion and garlic in olive oil, add tomatoes.',
        time: '12 min',
      },
      {
        title: 'Simmer and season',
        detail: 'Stir in herbs, salt, and a pinch of sugar if needed.',
        time: '8 min',
      },
      {
        title: 'Boil the pasta',
        detail: 'Cook pasta in salted water until al dente.',
        time: '10 min',
      },
      {
        title: 'Combine and finish',
        detail: 'Toss pasta with sauce and a splash of pasta water.',
        time: '5 min',
      },
      {
        title: 'Serve and store',
        detail: 'Plate, top with basil and parmesan, store leftovers.',
        time: '5 min',
      },
    ],
    tips: [
      'Salt the pasta water until it tastes slightly salty.',
      'Save a cup of pasta water to loosen the sauce.',
    ],
  },
  {
    id: 'cooking',
    title: 'Cooking a simple meal',
    keywords: ['cook', 'cooking', 'meal', 'dinner', 'lunch', 'breakfast', 'recipe'],
    duration: '60-90 min',
    difficulty: 'Easy',
    focus: 'Timing and flavor',
    tools: ['Knife', 'Cutting board', 'Pan', 'Pot', 'Timer'],
    deliverables: ['Hot meal ready to serve', 'Cleaned prep station'],
    steps: [
      {
        title: 'Pick the dish',
        detail: 'Choose a recipe that matches your time and ingredients.',
        time: '5 min',
      },
      {
        title: 'Gather ingredients',
        detail: 'Pull out everything you need and measure the key items.',
        time: '10 min',
      },
      {
        title: 'Prep your station',
        detail: 'Clear space, set a trash bowl, and preheat cookware.',
        time: '5 min',
      },
      {
        title: 'Prep ingredients',
        detail: 'Chop, slice, and portion so cooking stays smooth.',
        time: '15 min',
      },
      {
        title: 'Start the base',
        detail: 'Cook aromatics or base ingredients that need the most time.',
        time: '15 min',
      },
      {
        title: 'Add main items',
        detail: 'Cook proteins or main vegetables to the right doneness.',
        time: '15 min',
      },
      {
        title: 'Season and finish',
        detail: 'Taste, adjust salt, and add final herbs or sauce.',
        time: '5 min',
      },
      {
        title: 'Plate and reset',
        detail: 'Serve hot and wipe down surfaces while things simmer.',
        time: '10 min',
      },
    ],
    tips: [
      'Read the recipe once before starting.',
      'Start the longest step first.',
      'Taste and adjust as you go.',
    ],
  },
  {
    id: 'study',
    title: 'Focused study session',
    keywords: ['study', 'studying', 'revision', 'exam', 'homework'],
    duration: '90-120 min',
    difficulty: 'Medium',
    focus: 'Retention and practice',
    tools: ['Notebook', 'Flashcards', 'Timer'],
    deliverables: ['Summary notes', 'Practice answers'],
    steps: [
      {
        title: 'Define the goal',
        detail: 'Pick one topic and decide what "done" looks like.',
        time: '5 min',
      },
      {
        title: 'Gather materials',
        detail: 'Open notes, slides, and practice questions.',
        time: '5 min',
      },
      {
        title: 'Create a quick outline',
        detail: 'List the key concepts you must cover.',
        time: '10 min',
      },
      {
        title: 'Deep focus block',
        detail: 'Study the hardest section without distractions.',
        time: '30 min',
      },
      {
        title: 'Active recall',
        detail: 'Close the notes and explain the topic out loud.',
        time: '10 min',
      },
      {
        title: 'Practice questions',
        detail: 'Answer questions and check mistakes immediately.',
        time: '20 min',
      },
      {
        title: 'Wrap-up review',
        detail: 'Write a short summary and next steps.',
        time: '10 min',
      },
    ],
    tips: ['Study in blocks, not in one long stretch.', 'Use active recall to lock in memory.'],
  },
  {
    id: 'workout',
    title: 'Balanced workout routine',
    keywords: ['workout', 'exercise', 'gym', 'training', 'fitness'],
    duration: '45-70 min',
    difficulty: 'Medium',
    focus: 'Form and consistency',
    tools: ['Water bottle', 'Towel', 'Timer'],
    deliverables: ['Completed session log', 'Stretching done'],
    steps: [
      {
        title: 'Set the goal',
        detail: 'Choose strength, cardio, or mobility as the main focus.',
        time: '5 min',
      },
      {
        title: 'Warm up',
        detail: 'Move lightly to raise heart rate and loosen joints.',
        time: '10 min',
      },
      {
        title: 'Primary set',
        detail: 'Complete 3-4 main exercises with good form.',
        time: '25 min',
      },
      {
        title: 'Accessory work',
        detail: 'Add 1-2 lighter exercises for balance.',
        time: '10 min',
      },
      {
        title: 'Cool down',
        detail: 'Slow the pace and stretch key muscles.',
        time: '10 min',
      },
      {
        title: 'Log the session',
        detail: 'Note sets, reps, and how it felt.',
        time: '5 min',
      },
    ],
    tips: ['Start lighter than you think you need.', 'Stop if form breaks down.'],
  },
  {
    id: 'cleaning',
    title: 'Fast room reset',
    keywords: ['clean', 'cleaning', 'tidy', 'organize', 'room'],
    duration: '45-75 min',
    difficulty: 'Easy',
    focus: 'Order and speed',
    tools: ['Trash bag', 'Laundry basket', 'All-purpose cleaner'],
    deliverables: ['Clear surfaces', 'Fresh floors'],
    steps: [
      {
        title: 'Set the zones',
        detail: 'Split the room into 3-4 areas to tackle in order.',
        time: '5 min',
      },
      {
        title: 'Collect clutter',
        detail: 'Grab trash, dishes, and laundry into separate piles.',
        time: '10 min',
      },
      {
        title: 'Reset surfaces',
        detail: 'Wipe desks, shelves, and tables.',
        time: '15 min',
      },
      {
        title: 'Tidy storage',
        detail: 'Put items back where they belong.',
        time: '10 min',
      },
      {
        title: 'Floors last',
        detail: 'Sweep or vacuum, then spot clean if needed.',
        time: '10 min',
      },
      {
        title: 'Final check',
        detail: 'Open a window and do a 2-minute walk-through.',
        time: '5 min',
      },
    ],
    tips: ['Work top to bottom for faster cleaning.', 'Use a timer to stay focused.'],
  },
  {
    id: 'presentation',
    title: 'Short presentation build',
    keywords: ['presentation', 'slides', 'pitch', 'talk'],
    duration: '2-3 hours',
    difficulty: 'Medium',
    focus: 'Clarity and pacing',
    tools: ['Outline', 'Slides app', 'Timer'],
    deliverables: ['Slide deck', 'Speaker notes'],
    steps: [
      {
        title: 'Know the audience',
        detail: 'Write the main takeaway in one sentence.',
        time: '10 min',
      },
      {
        title: 'Outline the flow',
        detail: 'Open, 3 key points, and a clear close.',
        time: '20 min',
      },
      {
        title: 'Draft slide titles',
        detail: 'Make each title a complete thought.',
        time: '30 min',
      },
      {
        title: 'Add visuals',
        detail: 'Use one simple visual per point.',
        time: '30 min',
      },
      {
        title: 'Rehearse out loud',
        detail: 'Time the talk and trim any extra slides.',
        time: '20 min',
      },
      {
        title: 'Polish and export',
        detail: 'Check spelling and export a backup PDF.',
        time: '10 min',
      },
    ],
    tips: ['Keep one idea per slide.', 'Rehearse with a timer twice.'],
  },
  {
    id: 'coding',
    title: 'Build a small app feature',
    keywords: ['code', 'coding', 'feature', 'app', 'bugfix'],
    duration: '2-4 hours',
    difficulty: 'Medium',
    focus: 'Scope and quality',
    tools: ['Editor', 'Issue tracker', 'Test plan'],
    deliverables: ['Working feature', 'Notes for next steps'],
    steps: [
      {
        title: 'Clarify the scope',
        detail: 'Write the problem and success criteria in plain words.',
        time: '15 min',
      },
      {
        title: 'Map the flow',
        detail: 'Sketch the UI or API touch points.',
        time: '20 min',
      },
      {
        title: 'Break into tasks',
        detail: 'List 3-5 small commits or milestones.',
        time: '15 min',
      },
      {
        title: 'Build and test',
        detail: 'Implement the core path and run checks.',
        time: '90 min',
      },
      {
        title: 'Edge cases',
        detail: 'Handle errors and polish the UI.',
        time: '30 min',
      },
      {
        title: 'Review and document',
        detail: 'Write a short summary and next steps.',
        time: '15 min',
      },
    ],
    tips: ['Keep tasks small and test often.', 'Log trade-offs for later.'],
  },
]

const QUICK_PICKS = ['Pasta', 'Cooking', 'Study', 'Workout', 'Cleaning', 'Presentation', 'Coding']

const buildCustomPlan = (taskName) => ({
  id: 'custom',
  title: 'Custom task flow',
  duration: '60-120 min',
  difficulty: 'Flexible',
  focus: 'Clarity and momentum',
  tools: ['Notebook', 'Timer', 'Checklist'],
  shoppingList: [],
  deliverables: ['Clear next actions', 'Notes for follow-up'],
  steps: [
    {
      title: 'Define the outcome',
      detail: `Write a one-sentence outcome for ${taskName}.`,
      time: '5 min',
    },
    {
      title: 'List key steps',
      detail: 'Brainstorm every step, then group them into 4-6 phases.',
      time: '10 min',
    },
    {
      title: 'Gather inputs',
      detail: 'Collect files, tools, or info needed to start.',
      time: '10 min',
    },
    {
      title: 'Start with the hardest part',
      detail: 'Knock out the highest-risk step early.',
      time: '30 min',
    },
    {
      title: 'Finish the remaining tasks',
      detail: 'Complete the rest in order and note blockers.',
      time: '30 min',
    },
    {
      title: 'Review and wrap',
      detail: 'Check results and write down next actions.',
      time: '10 min',
    },
  ],
  tips: ['Focus on one phase at a time.', 'Turn blockers into simple next actions.'],
})

const normalizePlan = (rawPlan, taskName) => {
  const plan = rawPlan && typeof rawPlan === 'object' ? rawPlan : {}
  const safeArray = (value) => (Array.isArray(value) ? value.filter(Boolean) : [])
  const safeSteps = Array.isArray(plan.steps)
    ? plan.steps
        .map((step, index) => ({
          title: step?.title ? String(step.title) : `Step ${index + 1}`,
          detail: step?.detail ? String(step.detail) : '',
          time: step?.time ? String(step.time) : '10 min',
        }))
        .filter((step) => step.title || step.detail)
    : []

  const fallback = buildCustomPlan(taskName)

  return {
    id: plan.id || 'ai',
    title: plan.title || fallback.title,
    duration: plan.duration || fallback.duration,
    difficulty: plan.difficulty || fallback.difficulty,
    focus: plan.focus || fallback.focus,
    tools: safeArray(plan.tools),
    shoppingList: safeArray(plan.shoppingList),
    deliverables: safeArray(plan.deliverables),
    steps: safeSteps.length ? safeSteps : fallback.steps,
    tips: safeArray(plan.tips),
  }
}

const extractGeneratedText = (data) => {
  if (!data) {
    return ''
  }
  if (Array.isArray(data)) {
    const first = data[0]
    if (typeof first === 'string') {
      return first
    }
    return first?.generated_text || first?.summary_text || first?.text || ''
  }

  if (typeof data === 'string') {
    return data
  }

  return data.generated_text || data.summary_text || data.text || ''
}

const parseAiPlan = (text, taskName) => {
  const trimmed = text.trim()
  if (!trimmed) {
    return buildCustomPlan(taskName)
  }

  const jsonStart = trimmed.indexOf('{')
  const jsonEnd = trimmed.lastIndexOf('}')
  if (jsonStart !== -1 && jsonEnd !== -1) {
    try {
      const parsed = JSON.parse(trimmed.slice(jsonStart, jsonEnd + 1))
      return normalizePlan(parsed, taskName)
    } catch (error) {
      // Fall through to line parsing.
    }
  }

  const lines = trimmed
    .split('\n')
    .map((line) => line.replace(/^\s*[-*\d.)]+\s*/, '').trim())
    .filter(Boolean)

  const steps = lines.slice(0, 8).map((line, index) => ({
    title: `Step ${index + 1}`,
    detail: line,
    time: '10 min',
  }))

  return normalizePlan({ steps, title: `${taskName} plan` }, taskName)
}

const buildAiPrompt = (taskName) => `Return ONLY valid JSON in this format:\n\n` +
  `{"title":"...","duration":"...","difficulty":"...","focus":"...",` +
  `"shoppingList":["..."],"tools":["..."],"deliverables":["..."],` +
  `"steps":[{"title":"...","detail":"...","time":"..."}],"tips":["..."]}` +
  `\n\nTask: ${taskName}. Include a shopping list when it makes sense.`

const findTemplate = (taskName) => {
  const normalized = taskName.toLowerCase()
  return TASK_TEMPLATES.find((template) =>
    template.keywords.some((keyword) => normalized.includes(keyword)),
  )
}

function App() {
  const defaultTask = 'Pasta'
  const [taskInput, setTaskInput] = useState(defaultTask)
  const [currentTask, setCurrentTask] = useState(defaultTask)
  const [plan, setPlan] = useState(TASK_TEMPLATES[0])
  const [message, setMessage] = useState(`Showing a detailed plan for ${defaultTask}.`)
  const [hfModelId, setHfModelId] = useState(() =>
    readStorage(STORAGE_KEYS.modelId, DEFAULT_MODEL_ID),
  )
  const [hfApiKey, setHfApiKey] = useState(() =>
    readStorage(STORAGE_KEYS.apiKey, DEFAULT_API_KEY),
  )
  const [aiStatus, setAiStatus] = useState('')
  const [aiError, setAiError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    writeStorage(STORAGE_KEYS.modelId, hfModelId.trim())
  }, [hfModelId])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.apiKey, hfApiKey.trim())
  }, [hfApiKey])

  const clearAiMessages = () => {
    setAiStatus('')
    setAiError('')
  }

  const applyPlan = (taskName) => {
    clearAiMessages()
    const trimmed = taskName.trim()
    if (!trimmed) {
      setMessage('Type a task to generate a plan.')
      return
    }

    const match = findTemplate(trimmed)
    const nextPlan = match ? match : buildCustomPlan(trimmed)
    setPlan(nextPlan)
    setCurrentTask(trimmed)
    setMessage(`Showing a detailed plan for ${trimmed}.`)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    applyPlan(taskInput)
  }

  const handleQuickPick = (label) => {
    setTaskInput(label)
    applyPlan(label)
  }

  const handleAiGenerate = async () => {
    const trimmed = taskInput.trim() || currentTask
    if (!trimmed) {
      setAiError('Type a task to generate a plan.')
      return
    }

    const resolvedModelId = hfModelId.trim() || DEFAULT_MODEL_ID
    if (!resolvedModelId) {
      setAiError('Add a model id to generate a plan.')
      return
    }

    const resolvedApiKey = hfApiKey.trim() || DEFAULT_API_KEY
    if (!resolvedApiKey) {
      setAiError('Add your Hugging Face API key to generate steps.')
      return
    }

    setIsGenerating(true)
    setAiError('')
    setAiStatus('Generating AI plan...')

    try {
      const response = await fetch(
        `https://api-inference.huggingface.co/models/${resolvedModelId}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resolvedApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: buildAiPrompt(trimmed),
            parameters: {
              max_new_tokens: 450,
              temperature: 0.4,
            },
            options: {
              wait_for_model: true,
            },
          }),
        },
      )

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.error || `Request failed (${response.status})`)
      }

      const generatedText = extractGeneratedText(data)
      const aiPlan = parseAiPlan(generatedText, trimmed)
      setPlan(aiPlan)
      setCurrentTask(trimmed)
      setTaskInput(trimmed)
      setMessage(`AI plan generated for ${trimmed}.`)
      setAiStatus('AI plan ready.')
    } catch (error) {
      setAiStatus('')
      setAiError(error.message || 'AI request failed.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Task Planner</p>
          <h1>Turn a simple task into a detailed process.</h1>
          <p className="subtitle">
            Type a task like "pasta" and get steps, time estimates, and a shopping
            list when needed.
          </p>
          <div className="hero-actions">
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => handleQuickPick('Pasta')}
            >
              Try pasta
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => handleQuickPick('Study')}
            >
              Plan a study session
            </button>
          </div>
        </div>
        <div className="hero-card">
          <div className="hero-card-header">
            <span className="badge">Live plan</span>
            <span className="muted">Detailed steps, ready now</span>
          </div>
          <h3>{currentTask}</h3>
          <ul className="stat-list">
            <li>
              <span className="stat">{plan.steps.length}</span>
              <span className="stat-label">Steps</span>
            </li>
            <li>
              <span className="stat">{plan.duration}</span>
              <span className="stat-label">Estimated time</span>
            </li>
            <li>
              <span className="stat">{plan.difficulty}</span>
              <span className="stat-label">Difficulty</span>
            </li>
          </ul>
          <div className="swatches" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </header>

      <section className="planner">
        <form className="planner-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="task-input">
            What do you want to plan?
          </label>
          <div className="input-row">
            <input
              id="task-input"
              className="text-input"
              value={taskInput}
              onChange={(event) => setTaskInput(event.target.value)}
              placeholder="Cooking, study session, clean room, workout"
            />
            <button className="btn btn-primary" type="submit">
              Plan it
            </button>
          </div>
          <p className="message" role="status">
            {message}
          </p>
          <div className="quick-picks">
            {QUICK_PICKS.map((label) => (
              <button
                key={label}
                type="button"
                className="btn btn-pill"
                onClick={() => handleQuickPick(label)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="ai-panel">
            <div className="ai-header">
              <h4>AI generator</h4>
              <span className="pill subtle">Hugging Face</span>
            </div>
            <label className="field-label small" htmlFor="hf-model-id">
              Model id
            </label>
            <input
              id="hf-model-id"
              className="text-input"
              value={hfModelId}
              onChange={(event) => setHfModelId(event.target.value)}
              placeholder="Model id (for example: google/flan-t5-large)"
            />
            <label className="field-label small" htmlFor="hf-api-key">
              API key
            </label>
            <div className="input-row">
              <input
                id="hf-api-key"
                className="text-input"
                type="password"
                value={hfApiKey}
                onChange={(event) => setHfApiKey(event.target.value)}
                placeholder="hf_..."
                autoComplete="off"
              />
              <button
                className="btn btn-secondary"
                type="button"
                onClick={handleAiGenerate}
                disabled={isGenerating}
                aria-busy={isGenerating}
              >
                {isGenerating ? 'Generating...' : 'Generate with AI'}
              </button>
            </div>
            <p className="ai-note">Stored locally; client-side only.</p>
            {aiStatus ? <p className="ai-status">{aiStatus}</p> : null}
            {aiError ? <p className="ai-error">{aiError}</p> : null}
          </div>
        </form>

        <div className="planner-info">
          <div className="info-card">
            <h4>What you get</h4>
            <ul>
              <li>Clear steps with time estimates</li>
              <li>Tools and deliverables checklist</li>
              <li>Quick tips to stay on track</li>
            </ul>
          </div>
          <div className="info-card accent">
            <h4>Built-in templates</h4>
            <p>
              Common tasks have ready-to-use playbooks. Any other task gets a
              flexible custom plan.
            </p>
          </div>
        </div>
      </section>

      <section className="results" aria-live="polite">
        <div className="results-head">
          <div>
            <p className="eyebrow">Your plan</p>
            <h2>Plan for {currentTask}</h2>
            <p className="subtitle small">{plan.title}</p>
          </div>
          <div className="meta">
            <span className="pill">{plan.duration}</span>
            <span className="pill">{plan.difficulty}</span>
            <span className="pill">{plan.focus}</span>
          </div>
        </div>

        <div className="results-grid">
          <div className="steps">
            {plan.steps.map((step, index) => (
              <article
                key={`${step.title}-${index}`}
                className="step-card"
                style={{ '--delay': `${index * 0.08}s` }}
              >
                <div className="step-header">
                  <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.detail}</p>
                  </div>
                </div>
                <span className="time">{step.time}</span>
              </article>
            ))}
          </div>

          <aside className="side">
            {plan.shoppingList?.length ? (
              <div className="side-card">
                <h4>Shopping list</h4>
                <ul>
                  {plan.shoppingList.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div className="side-card">
              <h4>Tools</h4>
              <ul>
                {plan.tools.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="side-card">
              <h4>Deliverables</h4>
              <ul>
                {plan.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="side-card emphasis">
              <h4>Tips</h4>
              <ul>
                {plan.tips.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}

export default App

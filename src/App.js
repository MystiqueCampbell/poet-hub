import React, { useState } from 'react';

const VALID_TOKENS = [
  "MPF-POET-ACCESS-2024",
  "MPF-PREMIUM-2024",
  "MPF-CREATOR-2024"
];

const PoetHub = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTool, setActiveTool] = useState('analyze');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({});

  const handleTokenSubmit = (token) => {
    if (VALID_TOKENS.includes(token)) {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const callClaude = async (prompt) => {
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [{ 
            role: "user", 
            content: prompt + "\n\nCRITICAL FORMATTING RULES:\n- Use ONLY plain text with clear spacing\n- NO asterisks (*) for emphasis - use plain text\n- NO hashtags (#) for headers - write headers in plain text\n- NO em dashes (—) - use regular hyphens (-) or commas\n- NO markdown symbols of any kind\n- Use numbered lists (1. 2. 3.) for sequences\n- Use bullet points with • symbol only\n- Add blank lines between sections\n- Write everything in clean, readable plain text" 
          }],
        })
      });

      const data = await response.json();
      return data.content[0].text;
    } catch (error) {
      throw new Error("Unable to process request. Please try again.");
    }
  };

  const handleGenerate = async (tool, inputData) => {
    setLoading(true);
    setResults({ ...results, [tool]: "Processing your request..." });

    try {
      let prompt = "";
      
      switch(tool) {
        case 'analyze':
          prompt = `Analyze this poem comprehensively:

${inputData.poem}

Provide:
1. Overall tone and mood
2. Main themes
3. Strengths (what works well)
4. Weaknesses (areas for improvement)
5. Emotional impact rating (1-10)
6. Technical execution rating (1-10)

Be specific and actionable.`;
          break;

        case 'rewrite':
          prompt = `Rewrite this poem in 3 different styles:

Original:
${inputData.poem}

Provide:
1. SOFTER VERSION (gentler, more vulnerable tone)
2. PUNCHIER VERSION (sharp, impactful, concise)
3. CINEMATIC VERSION (visual, expansive, story-driven)

Label each version clearly.`;
          break;

        case 'style-match':
          prompt = `Rewrite this poem in the style of ${inputData.poet}:

Original poem:
${inputData.poem}

Capture ${inputData.poet}'s:
- Signature techniques
- Tone and voice
- Structural patterns
- Imagery choices
- Emotional approach

Provide the rewritten version.`;
          break;

        case 'title-gen':
          prompt = `Generate 10 compelling titles for this poem:

${inputData.poem}

Make titles:
- Emotionally engaging
- Instagram-friendly
- Mysterious or intriguing
- Memorable
- Varied in style (some poetic, some direct, some metaphorical)

List them numbered 1-10.`;
          break;

        case 'feedback':
          prompt = `Provide line-by-line feedback for this poem:

${inputData.poem}

For each line or section:
- What works
- What could be stronger
- Specific suggestions
- Alternative phrasings where helpful

Be encouraging but honest.`;
          break;

        case 'meter-rhythm':
          prompt = `Analyze the meter and rhythm of this poem:

${inputData.poem}

Provide:
1. Rhythmic pattern analysis
2. Flow assessment (smooth vs. jarring)
3. Pacing evaluation
4. Line length variation impact
5. Suggestions for improving rhythm
6. Overall rhythm score (1-10)`;
          break;

        case 'imagery-score':
          prompt = `Evaluate the imagery in this poem:

${inputData.poem}

Provide:
1. Imagery strength rating (1-10)
2. Most powerful images
3. Weak or cliché imagery
4. Sensory details assessment (visual, tactile, auditory, etc.)
5. Specific suggestions for stronger imagery
6. Examples of how to enhance 2-3 lines`;
          break;

        case 'voice-detection':
          prompt = `Identify the unique voice and writing identity in this poem:

${inputData.poem}

Analyze:
1. Voice characteristics (formal, conversational, raw, etc.)
2. Recurring stylistic choices
3. Emotional signature
4. Unique strengths in this writer's voice
5. How to amplify their authentic voice
6. Comparison to similar poets (if applicable)`;
          break;

        case 'prompt-expander':
          prompt = `Expand this poetry idea into a full draft poem:

Idea: ${inputData.idea}

Create a complete poem (12-20 lines) that:
- Develops the core concept
- Uses vivid imagery
- Has emotional depth
- Maintains consistent tone
- Includes specific details
- Feels authentic and raw`;
          break;

        default:
          prompt = "";
      }

      const result = await callClaude(prompt);
      setResults({ ...results, [tool]: result });
    } catch (error) {
      setResults({ ...results, [tool]: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <TokenGate onSubmit={handleTokenSubmit} />;
  }

  return <Dashboard 
    activeTool={activeTool}
    setActiveTool={setActiveTool}
    onGenerate={handleGenerate}
    loading={loading}
    results={results}
  />;
};

const TokenGate = ({ onSubmit }) => {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!token.trim()) {
      setError('Please enter a token');
      return;
    }

    if (onSubmit(token)) {
      setError('');
    } else {
      setError('Invalid access token');
    }
  };

  return (
    <div style={styles.tokenGate}>
      <div style={styles.gateContainer}>
        <h1 style={styles.gateTitle}>POET HUB</h1>
        <p style={styles.subtitle}>Professional Poetry Analysis Tools</p>
        <div style={styles.gateForm}>
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Enter your access token"
            style={styles.input}
          />
          <button onClick={handleSubmit} style={styles.submitBtn}>
            Access Tools
          </button>
          {error && <p style={styles.errorMsg}>{error}</p>}
        </div>
        <div style={styles.gateFooter}>
          <p>Powered by MicroPoetry Features</p>
        </div>
      </div>
    </div>
  );
};

const Dashboard = ({ activeTool, setActiveTool, onGenerate, loading, results }) => {
  const tools = [
    { 
      id: 'analyze', 
      name: 'Poem Analyzer', 
      desc: 'Get comprehensive analysis of tone, themes, strengths, and weaknesses',
      howTo: 'Use this when you have a completed poem and want an overall assessment. Perfect for understanding how your work lands emotionally and technically before sharing it with readers or submitting for publication.'
    },
    { 
      id: 'rewrite', 
      name: 'Rewrite Tool', 
      desc: 'Rewrite your poem in 3 styles: softer, punchier, cinematic',
      howTo: 'Explore different versions of your poem to find the right tone. Great when you know what you want to say but are unsure about the delivery. Compare versions to see which resonates most with your intended message.'
    },
    { 
      id: 'style-match', 
      name: 'Style Matcher', 
      desc: 'Emulate the style of your favorite poet',
      howTo: 'Learn from the masters by seeing your work reimagined in their voice. Enter any poet you admire to understand their techniques and see how they might approach your subject matter. Excellent for studying craft and finding inspiration.'
    },
    { 
      id: 'title-gen', 
      name: 'Title Generator', 
      desc: 'Generate 10 compelling, engagement-worthy titles',
      howTo: 'Stuck on what to call your poem? Get multiple title options that capture your work\'s essence. Perfect for Instagram posts, submissions, or when you need something memorable that draws readers in.'
    },
    { 
      id: 'feedback', 
      name: 'Line Feedback', 
      desc: 'Get detailed critique for every line',
      howTo: 'Receive specific, actionable feedback on each line of your poem. Use this during revision when you sense something is off but can\'t pinpoint what. Great for strengthening individual lines and understanding what\'s working versus what needs attention.'
    },
    { 
      id: 'meter-rhythm', 
      name: 'Meter & Rhythm', 
      desc: 'Evaluate pacing, flow, and rhythmic patterns',
      howTo: 'Analyze how your poem sounds when read aloud. Use this to fix awkward phrasing, improve flow, and ensure your rhythm supports your meaning. Essential for spoken word poets and anyone who wants their work to sound as good as it reads.'
    },
    { 
      id: 'imagery-score', 
      name: 'Imagery Power Score', 
      desc: 'Rate imagery strength and get improvement suggestions',
      howTo: 'Discover which images hit hard and which fall flat. Get specific suggestions for making your sensory details more vivid and memorable. Use this to transform abstract concepts into concrete, visual language that readers can feel.'
    },
    { 
      id: 'voice-detection', 
      name: 'Voice & Identity Detection', 
      desc: 'Identify your unique writing traits and voice',
      howTo: 'Understand what makes your writing distinctively yours. Use this to recognize your strengths, lean into your authentic style, and develop a consistent voice across your work. Perfect when building your brand as a poet.'
    },
    { 
      id: 'prompt-expander', 
      name: 'Prompt Expander', 
      desc: 'Turn a short idea into a full poem draft',
      howTo: 'Beat writer\'s block by turning a simple concept or feeling into a complete poem. Enter a brief idea like "missing my grandmother" or "the weight of silence" and receive a full draft to refine. Great for daily writing practice or when inspiration strikes but words don\'t flow.'
    }
  ];

  return (
    <div style={styles.dashboard}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <h2>POET HUB</h2>
        </div>
        <nav style={styles.navMenu}>
          {tools.map(tool => (
            <a
              key={tool.id}
              href="#"
              onClick={(e) => { e.preventDefault(); setActiveTool(tool.id); }}
              style={{
                ...styles.navItem,
                ...(activeTool === tool.id ? styles.navItemActive : {})
              }}
            >
              {tool.name}
            </a>
          ))}
        </nav>
      </aside>

      <main style={styles.mainContent}>
        {tools.map(tool => (
          activeTool === tool.id && (
            <ToolSection
              key={tool.id}
              tool={tool}
              onGenerate={onGenerate}
              loading={loading}
              result={results[tool.id]}
            />
          )
        ))}
      </main>
    </div>
  );
};

const ToolSection = ({ tool, onGenerate, loading, result }) => {
  const [poemInput, setPoemInput] = useState('');
  const [poetInput, setPoetInput] = useState('');
  const [ideaInput, setIdeaInput] = useState('');

  const handleGenerate = () => {
    let inputData = {};

    if (tool.id === 'style-match') {
      if (!poetInput.trim() || !poemInput.trim()) {
        alert('Please enter both poet name and poem');
        return;
      }
      inputData = { poet: poetInput, poem: poemInput };
    } else if (tool.id === 'prompt-expander') {
      if (!ideaInput.trim()) {
        alert('Please enter your poem idea');
        return;
      }
      inputData = { idea: ideaInput };
    } else {
      if (!poemInput.trim()) {
        alert('Please enter your poem');
        return;
      }
      inputData = { poem: poemInput };
    }

    onGenerate(tool.id, inputData);
  };

  const getButtonText = () => {
    const texts = {
      'analyze': 'Analyze Poem',
      'rewrite': 'Rewrite Poem',
      'style-match': 'Match Style',
      'title-gen': 'Generate Titles',
      'feedback': 'Get Feedback',
      'meter-rhythm': 'Analyze Rhythm',
      'imagery-score': 'Score Imagery',
      'voice-detection': 'Detect Voice',
      'prompt-expander': 'Expand Prompt'
    };
    return loading ? 'Generating...' : texts[tool.id];
  };

  return (
    <div style={styles.toolSection}>
      <h1 style={styles.toolTitle}>{tool.name}</h1>
      <p style={styles.toolDesc}>{tool.desc}</p>
      <p style={styles.toolHowTo}>{tool.howTo}</p>

      {tool.id === 'style-match' && (
        <input
          type="text"
          value={poetInput}
          onChange={(e) => setPoetInput(e.target.value)}
          placeholder="Poet name (e.g., Rupi Kaur, Ocean Vuong)"
          style={styles.textInput}
        />
      )}

      {tool.id === 'prompt-expander' ? (
        <textarea
          value={ideaInput}
          onChange={(e) => setIdeaInput(e.target.value)}
          placeholder="Enter your poem idea (e.g., 'losing someone slowly')"
          style={styles.textarea}
        />
      ) : (
        <textarea
          value={poemInput}
          onChange={(e) => setPoemInput(e.target.value)}
          placeholder="Paste your poem here..."
          style={styles.textarea}
        />
      )}

      <button
        onClick={handleGenerate}
        disabled={loading}
        style={{
          ...styles.generateBtn,
          ...(loading ? styles.generateBtnDisabled : {})
        }}
      >
        {getButtonText()}
      </button>

      {result && (
        <div style={styles.results}>
          {result}
        </div>
      )}
    </div>
  );
};

const styles = {
  tokenGate: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #000 0%, #1a1a1a 100%)',
  },
  gateContainer: {
    textAlign: 'center',
    maxWidth: '400px',
    padding: '40px',
    background: '#111',
    border: '1px solid #333',
    borderRadius: '8px',
  },
  gateTitle: {
    fontSize: '2.5rem',
    letterSpacing: '4px',
    marginBottom: '10px',
    color: '#fff',
  },
  subtitle: {
    color: '#888',
    marginBottom: '40px',
    fontSize: '0.9rem',
  },
  gateForm: {
    marginBottom: '20px',
  },
  input: {
    width: '100%',
    padding: '15px',
    background: '#000',
    border: '1px solid #333',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '1rem',
    marginBottom: '20px',
  },
  submitBtn: {
    width: '100%',
    padding: '15px',
    background: '#fff',
    color: '#000',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  errorMsg: {
    color: '#ff4444',
    fontSize: '0.9rem',
    marginTop: '15px',
  },
  gateFooter: {
    marginTop: '30px',
    color: '#555',
    fontSize: '0.8rem',
  },
  dashboard: {
    display: 'flex',
    minHeight: '100vh',
    background: '#000',
  },
  sidebar: {
    width: '250px',
    background: '#111',
    borderRight: '1px solid #333',
    padding: '30px 0',
    height: '100vh',
    overflowY: 'auto',
    position: 'fixed',
  },
  logo: {
    padding: '0 30px 30px',
    borderBottom: '1px solid #333',
    marginBottom: '20px',
    color: '#fff',
  },
  navMenu: {
    display: 'flex',
    flexDirection: 'column',
  },
  navItem: {
    padding: '15px 30px',
    color: '#888',
    textDecoration: 'none',
    borderLeft: '3px solid transparent',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  navItemActive: {
    color: '#fff',
    borderLeftColor: '#fff',
    background: '#1a1a1a',
  },
  mainContent: {
    marginLeft: '250px',
    padding: '50px',
    flex: 1,
    color: '#fff',
  },
  toolSection: {
    maxWidth: '800px',
  },
  toolTitle: {
    fontSize: '2rem',
    marginBottom: '10px',
  },
  toolDesc: {
    color: '#888',
    marginBottom: '15px',
  },
  toolHowTo: {
    color: '#999',
    marginBottom: '30px',
    fontSize: '0.9rem',
    lineHeight: '1.6',
    fontStyle: 'italic',
    padding: '15px',
    background: '#0a0a0a',
    borderLeft: '3px solid #333',
    borderRadius: '4px',
  },
  textInput: {
    width: '100%',
    padding: '15px',
    background: '#111',
    border: '1px solid #333',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '1rem',
    marginBottom: '20px',
  },
  textarea: {
    width: '100%',
    minHeight: '200px',
    padding: '15px',
    background: '#111',
    border: '1px solid #333',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '1rem',
    fontFamily: 'inherit',
    resize: 'vertical',
    marginBottom: '20px',
  },
  generateBtn: {
    padding: '15px 40px',
    background: '#fff',
    color: '#000',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  generateBtnDisabled: {
    background: '#333',
    color: '#666',
    cursor: 'not-allowed',
  },
  results: {
    marginTop: '30px',
    padding: '30px',
    background: '#111',
    border: '1px solid #333',
    borderRadius: '4px',
    whiteSpace: 'pre-wrap',
    lineHeight: '1.8',
    color: '#fff',
    fontSize: '0.95rem',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
};

export default PoetHub;
import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
});

const Mermaid = ({ chart }) => {
  const ref = useRef(null);
  const [error, setRenderingError] = useState(false);
  const [svg, setSvg] = useState('');

  useEffect(() => {
    const renderChart = async () => {
      try {
        if (!ref.current || !chart || chart.trim() === '') return;
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        const result = await mermaid.render(id, chart);
        setSvg(result.svg);
        setRenderingError(false);
      } catch (err) {
        console.error('Mermaid rendering failed', err);
        setRenderingError(true);
      }
    };
    renderChart();
  }, [chart]);

  if (error) return (
    <div style={{ padding: '1rem', textAlign: 'center', border: '1px dashed var(--glass-border)', borderRadius: '8px', margin: '2rem 0', color: 'var(--text-secondary)' }}>
      <p>📝 Professor is sketching this diagram... (Syntax Refreshing)</p>
    </div>
  );

  return (
    <div 
        className="mermaid-diagram" 
        dangerouslySetInnerHTML={{ __html: svg }} 
        style={{ display: 'flex', justifyContent: 'center', margin: '2rem 0', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }} 
    />
  );
};

export default Mermaid;

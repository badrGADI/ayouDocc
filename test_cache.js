import fetch from 'node-fetch';

async function testProxy() {
  const targetUrl = 'https://ijlmh.com/paper/the-pitfalls-of-fidic-contracts-a-critical-legal-analysis-of-risk-allocation-in-construction-projects/';
  
  const urls = [
    `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(targetUrl)}`,
  ];
  
  for (const proxy of urls) {
    try {
      console.log(`\nTesting: ${proxy}`);
      const r = await fetch(proxy);
      if (!r.ok) {
        console.log(`Failed HTTP ${r.status}`);
        continue;
      }
      const content = await r.text();
      
      const hasPdf = content.includes('.pdfli') || content.includes('The-Pitfalls-of-FIDIC-Contracts.pdf');
      console.log(`Content length: ${content.length}`);
      console.log(`Has PDF link: ${hasPdf}`);
      
      if (!hasPdf) {
        if (content.includes('Oops') || content.includes('403')) {
          console.log('Error in content!');
        }
      }
    } catch (e) {
      console.log('Error:', e.message);
    }
  }
}

testProxy();

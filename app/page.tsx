'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [text, setText] = useState('');
  const [mounted, setMounted] = useState(false);
  const [selectedExperience, setSelectedExperience] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [mascotPosition, setMascotPosition] = useState({ x: 50, y: 50 });
  const [mascotVisible, setMascotVisible] = useState(true);
  const [mascotExploding, setMascotExploding] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [mascotBehavior, setMascotBehavior] = useState<'idle' | 'escaping' | 'teasing'>('idle');
  const [mascotFace, setMascotFace] = useState<'rocket' | 'scared' | 'teasing'>('rocket');
  const fullText = '> BLOCKCHAIN_DEVELOPER.BIN';
  
  useEffect(() => {
    setMounted(true);
    let i = 0;
    const typing = setInterval(() => {
      if (i < fullText.length) {
        setText(fullText.slice(0, i + 1));
        i++;
      } else {
        clearInterval(typing);
      }
    }, 100);
    return () => clearInterval(typing);
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
        closeProjectModal();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Mascot escape/tease behavior
  useEffect(() => {
    if (!mascotVisible) return;

    let lastActionTime = 0;
    const actionCooldown = 300; // Minimum 300ms between actions

    const checkDistance = () => {
      const now = Date.now();
      if (now - lastActionTime < actionCooldown) return;

      const mascotCenterX = mascotPosition.x + 40; // Half of mascot size
      const mascotCenterY = mascotPosition.y + 40;
      
      const distance = Math.sqrt(
        Math.pow(mousePosition.x - mascotCenterX, 2) + 
        Math.pow(mousePosition.y - mascotCenterY, 2)
      );

      // Trigger distance - when mouse gets within 200px
      const triggerDistance = 200;
      const closeDistance = 100; // Very close distance
      
      // Update face based on proximity
      if (distance < triggerDistance) {
        // Cursor is near - always show scared face when near
        if (distance < closeDistance) {
          setMascotFace('scared');
        }
      } else {
        // Far away - show rocket face
        if (mascotFace === 'scared') {
          setMascotFace('rocket');
        }
      }
      
      if (distance < triggerDistance && distance > 0) {
        // More playful: 40% chance to tease when far, 15% when close
        const teaseChance = distance < closeDistance ? 0.15 : 0.4;
        const shouldTease = Math.random() < teaseChance;
        
        const maxX = window.innerWidth - 80;
        const maxY = window.innerHeight - 80;

        let newX: number;
        let newY: number;

        if (shouldTease) {
          // Move towards the cursor (tease) - more distance for more teasing
          setMascotBehavior('teasing');
          setMascotFace('teasing'); // Show teasing face when playing around
          const angle = Math.atan2(mousePosition.y - mascotCenterY, mousePosition.x - mascotCenterX);
          const moveDistance = 40 + Math.random() * 30; // Move 40-70px towards cursor
          newX = mascotPosition.x + Math.cos(angle) * moveDistance;
          newY = mascotPosition.y + Math.sin(angle) * moveDistance;
          
          // After teasing, quickly escape and show scared face
          setTimeout(() => {
            if (mascotBehavior === 'teasing') {
              const escapeAngle = angle + Math.PI; // Opposite direction
              const escapeX = Math.max(0, Math.min(maxX, newX + Math.cos(escapeAngle) * 80));
              const escapeY = Math.max(0, Math.min(maxY, newY + Math.sin(escapeAngle) * 80));
              setMascotPosition({ x: escapeX, y: escapeY });
              setMascotBehavior('escaping');
              setMascotFace('scared'); // Show scared face when escaping
            }
          }, 500);
        } else {
          // Escape away from cursor - variable distance based on proximity
          setMascotBehavior('escaping');
          setMascotFace('scared'); // Show scared face when cursor is near
          const angle = Math.atan2(mascotCenterY - mousePosition.y, mascotCenterX - mousePosition.x);
          const escapeDistance = distance < closeDistance ? 150 + Math.random() * 150 : 80 + Math.random() * 80;
          
          // Add some randomness to escape direction for playfulness
          const randomAngle = angle + (Math.random() - 0.5) * 0.5;
          newX = mascotPosition.x + Math.cos(randomAngle) * escapeDistance;
          newY = mascotPosition.y + Math.sin(randomAngle) * escapeDistance;
        }

        // Keep within bounds
        newX = Math.max(0, Math.min(maxX, newX));
        newY = Math.max(0, Math.min(maxY, newY));

        setMascotPosition({ x: newX, y: newY });
        lastActionTime = now;

        // Reset behavior after animation, but keep face based on proximity
        setTimeout(() => {
          setMascotBehavior('idle');
          // Only reset face to rocket if cursor is far away
          const currentDist = Math.sqrt(
            Math.pow(mousePosition.x - (mascotPosition.x + 40), 2) + 
            Math.pow(mousePosition.y - (mascotPosition.y + 40), 2)
          );
          if (currentDist >= triggerDistance) {
            setMascotFace('rocket');
          }
        }, 600);
      } else if (distance >= triggerDistance) {
        // Reset to idle when far away
        setMascotBehavior('idle');
        setMascotFace('rocket');
      }
    };

    const interval = setInterval(checkDistance, 50); // Check every 50ms for smoother reactions
    return () => clearInterval(interval);
  }, [mascotVisible, mousePosition, mascotPosition, mascotBehavior, mascotFace]);

  // Mascot random movement (when idle)
  useEffect(() => {
    if (!mascotVisible) return;
    
    const moveMascot = () => {
      const maxX = window.innerWidth - 80; // mascot width
      const maxY = window.innerHeight - 80; // mascot height
      const newX = Math.random() * maxX;
      const newY = Math.random() * maxY;
      setMascotPosition({ x: newX, y: newY });
    };

    const interval = setInterval(moveMascot, 6000 + Math.random() * 4000); // Random interval 6-10 seconds (slower for more focus on chase behavior)
    return () => clearInterval(interval);
  }, [mascotVisible]);

  const handleMascotClick = () => {
    setMascotExploding(true);
    setTimeout(() => {
      setMascotVisible(false);
      setMascotExploding(false);
      // Respawn after 5 seconds
      setTimeout(() => {
        setMascotVisible(true);
        setMascotFace('rocket'); // Reset face to rocket when respawning
        setMascotBehavior('idle');
        setMascotPosition({ 
          x: Math.random() * (window.innerWidth - 80), 
          y: Math.random() * (window.innerHeight - 80) 
        });
      }, 5000);
    }, 600); // Explosion animation duration
  };

  const experiences = {
    'thefastway': {
      name: 'TheFastWay',
      role: 'Senior Blockchain Developer',
      period: '2023 - 2024',
      description: 'Developed high-performance blockchain solutions and smart contract infrastructure.',
      achievements: [
        'Architected scalable DeFi protocols with advanced security features',
        'Optimized transaction processing for improved throughput',
        'Led integration of cross-chain functionality'
      ]
    },
    'astranova': {
      name: 'AstraNova',
      role: 'Blockchain Architect',
      period: '2022 - 2023',
      description: 'Designed and implemented innovative blockchain solutions and decentralized applications.',
      achievements: [
        'Built secure smart contract infrastructure',
        'Implemented Web3 integration layer',
        'Conducted comprehensive security audits'
      ]
    },
    'plena': {
      name: 'Plena Finance',
      role: 'Smart Contract Engineer',
      period: '2021 - 2022',
      description: 'Developed DeFi protocols and financial infrastructure on blockchain.',
      achievements: [
        'Created automated market maker (AMM) contracts',
        'Implemented yield optimization strategies',
        'Enhanced protocol security and gas efficiency'
      ]
    },
    'dextrlabs': {
      name: 'DextrLabs',
      role: 'Blockchain Developer',
      period: '2020 - 2021',
      description: 'Built decentralized applications and blockchain-based solutions.',
      achievements: [
        'Developed NFT marketplace smart contracts',
        'Integrated multiple blockchain networks',
        'Created developer tools and SDKs'
      ]
    }
  };

  const projects = {
    'defi-exchange': {
      name: 'DeFi Exchange Protocol',
      type: 'Smart Contract Development',
      period: '2024',
      description: 'Built a decentralized exchange protocol with automated market maker functionality, supporting multiple token pairs and liquidity pools.',
      technologies: ['Solidity', 'Hardhat', 'Ethers.js', 'React', 'Web3.js'],
      achievements: [
        'Implemented AMM with constant product formula',
        'Achieved 99.9% uptime with robust testing',
        'Optimized gas costs by 45% through efficient algorithms',
        'Integrated flash loan protection mechanisms'
      ],
      metrics: {
        tvl: '$5M+',
        transactions: '50K+',
        users: '2.5K+'
      }
    },
    'nft-marketplace': {
      name: 'NFT Marketplace Platform',
      type: 'Full-Stack DApp',
      period: '2023',
      description: 'Developed a comprehensive NFT marketplace with minting, trading, and auction features on Ethereum and Polygon networks.',
      technologies: ['Solidity', 'React', 'Next.js', 'IPFS', 'The Graph'],
      achievements: [
        'Built ERC-721 and ERC-1155 smart contracts',
        'Integrated IPFS for decentralized storage',
        'Created real-time bidding system',
        'Implemented royalty distribution mechanism'
      ],
      metrics: {
        volume: '$2M+',
        nfts: '10K+',
        collections: '500+'
      }
    },
    'dao-governance': {
      name: 'DAO Governance System',
      type: 'Governance Protocol',
      period: '2023',
      description: 'Designed and deployed a decentralized autonomous organization with proposal voting, treasury management, and token-based governance.',
      technologies: ['Solidity', 'OpenZeppelin', 'Snapshot', 'TypeScript'],
      achievements: [
        'Implemented time-locked execution for security',
        'Created delegation and vote weighting system',
        'Built multi-signature treasury management',
        'Integrated off-chain voting with Snapshot'
      ],
      metrics: {
        members: '5K+',
        proposals: '200+',
        treasury: '$10M+'
      }
    },
    'yield-optimizer': {
      name: 'Yield Optimization Vault',
      type: 'DeFi Protocol',
      period: '2022',
      description: 'Created an automated yield farming optimizer that maximizes returns across multiple DeFi protocols with auto-compounding strategies.',
      technologies: ['Solidity', 'Chainlink', 'Web3.py', 'PostgreSQL'],
      achievements: [
        'Automated strategy rebalancing based on APY',
        'Integrated Chainlink oracles for price feeds',
        'Implemented emergency withdrawal mechanisms',
        'Created custom reward distribution logic'
      ],
      metrics: {
        apy: '15-40%',
        deposits: '$3M+',
        protocols: '8+'
      }
    },
    'bridge-protocol': {
      name: 'Cross-Chain Bridge',
      type: 'Infrastructure',
      period: '2022',
      description: 'Built a secure cross-chain bridge enabling asset transfers between Ethereum, BSC, and Polygon with validator consensus.',
      technologies: ['Solidity', 'Node.js', 'Redis', 'MongoDB'],
      achievements: [
        'Multi-signature validation system',
        'Real-time monitoring and alerts',
        'Failed transaction recovery mechanism',
        'Support for multiple token standards'
      ],
      metrics: {
        volume: '$8M+',
        transfers: '25K+',
        chains: '3'
      }
    },
    'staking-platform': {
      name: 'Staking & Rewards Platform',
      type: 'Token Economics',
      period: '2021',
      description: 'Developed a flexible staking platform with multiple pool types, lock periods, and reward mechanisms for token holders.',
      technologies: ['Solidity', 'React', 'GraphQL', 'The Graph'],
      achievements: [
        'Dynamic APY based on lock duration',
        'Early unstaking penalty system',
        'Compound interest calculation on-chain',
        'Real-time rewards tracking dashboard'
      ],
      metrics: {
        staked: '$4M+',
        stakers: '3K+',
        pools: '12'
      }
    }
  };

  const techStack = [
    { name: 'Solidity', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/solidity/solidity-original.svg', color: '#363636' },
    { name: 'Rust', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/rust/rust-plain.svg', color: '#CE422B' },
    { name: 'TypeScript', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg', color: '#3178C6' },
    { name: 'JavaScript', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', color: '#F7DF1E' },
    { name: 'React', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', color: '#61DAFB' },
    { name: 'Next.js', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg', color: '#000000' },
    { name: 'Node.js', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg', color: '#339933' },
    { name: 'Python', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', color: '#3776AB' },
    { name: 'Hardhat', logo: 'https://hardhat.org/_next/static/media/hardhat-logo.5c5f687b.svg', color: '#FFF100' },
    { name: 'Web3.js', logo: 'https://cdn.worldvectorlogo.com/logos/web3js.svg', color: '#F16822' },
    { name: 'Ethers.js', logo: 'https://docs.ethers.org/v5/static/logo.svg', color: '#2E3BA0' },
    { name: 'GraphQL', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/graphql/graphql-plain.svg', color: '#E10098' },
    { name: 'MongoDB', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg', color: '#47A248' },
    { name: 'PostgreSQL', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg', color: '#4169E1' },
    { name: 'Docker', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg', color: '#2496ED' },
    { name: 'Git', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', color: '#F05032' },
  ];

  const closeModal = () => setSelectedExperience(null);
  const closeProjectModal = () => setSelectedProject(null);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#00ff41] overflow-x-hidden">
      {/* Scanlines overlay */}
      <div className="scanlines"></div>
      
      {/* Cyberpunk circuit overlay */}
      <div className="circuit-bg"></div>
      
      {/* Hexagon pattern */}
      <div className="hexagon-pattern"></div>
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        <div className="grid-bg"></div>
        <div className="cyber-glow cyber-glow-1"></div>
        <div className="cyber-glow cyber-glow-2"></div>
        
        <div className="relative z-10 text-center max-w-7xl mx-auto" style={{padding: '5rem 4rem'}}>
          <div className="cyber-badge" style={{marginBottom: '3rem'}}>
            <span className="text-xs tracking-widest">// SYSTEM ONLINE //</span>
          </div>
          
          <div className="terminal-text text-xl md:text-2xl font-mono" style={{marginBottom: '4rem'}}>
            {text}<span className="cursor-blink">_</span>
          </div>
          
          <h1 className="glitch text-5xl md:text-8xl font-bold text-[#ff00ff] cyber-text" data-text="AKHIL PREMRAJ" style={{marginBottom: '4rem'}}>
            <span className="holographic">AKHIL PREMRAJ</span>
          </h1>
          
          <div className="neon-box inline-block relative" style={{padding: '2rem 3rem', marginBottom: '4rem'}}>
            <div className="corner-accent top-left"></div>
            <div className="corner-accent top-right"></div>
            <div className="corner-accent bottom-left"></div>
            <div className="corner-accent bottom-right"></div>
            <h2 className="text-2xl md:text-4xl font-mono text-[#00ffff]">
              SENIOR BLOCKCHAIN ARCHITECT
            </h2>
          </div>
          
          <p className="text-xl md:text-2xl font-mono text-[#00ff41] typing-text" style={{marginBottom: '4rem'}}>
            Decentralizing the Future • One Block at a Time
          </p>
          
          <div className="flex justify-center text-sm font-mono text-[#00ffff]" style={{gap: '2rem'}}>
            <div className="status-indicator">
              <span className="status-dot"></span> AVAILABLE
            </div>
            <div className="status-separator">|</div>
            <div className="status-indicator">
              <span className="status-dot status-dot-green"></span> VERIFIED
            </div>
            <div className="status-separator">|</div>
            <div className="status-indicator">
              <span className="status-dot status-dot-purple"></span> ELITE
            </div>
          </div>
        </div>
        
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </section>

      {/* About Me Section */}
      <section id="about" className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        <div className="cyber-divider"></div>
        <div className="grid-bg"></div>
        <div className="cyber-glow cyber-glow-1"></div>
        <div className="cyber-glow cyber-glow-2"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto w-full" style={{padding: '5rem 4rem'}}>
          <div className="section-header justify-center mx-auto" style={{maxWidth: 'fit-content', marginBottom: '4rem'}}>
            <span className="section-number">02</span>
            <h2 className="section-title text-4xl md:text-6xl font-bold text-[#ff00ff] font-mono">
              {'<ABOUT_ME />'}
            </h2>
            <div className="section-line"></div>
          </div>

          <div className="terminal-window cyber-panel max-w-6xl mx-auto">
            <div className="terminal-header">
              <span className="terminal-btn red"></span>
              <span className="terminal-btn yellow"></span>
              <span className="terminal-btn green"></span>
              <span className="ml-4 text-xs">bio.sh</span>
              <span className="ml-auto text-xs text-[#00ff41]">⬢ AUTHENTICATED</span>
            </div>
            <div className="terminal-content font-mono" style={{padding: '4rem 4rem'}}>
              <p className="text-lg text-[#ff00ff]" style={{marginBottom: '3rem'}}>$ ./display_profile.sh --verbose</p>
              <p className="text-base text-[#00ffff]" style={{marginBottom: '4rem'}}>
                ━━━ LOADING DEVELOPER PROFILE ━━━
              </p>
              
              <div className="grid md:grid-cols-2 gap-8 items-start">
                {/* Photo Terminal */}
                <div className="photo-terminal">
                  <div className="photo-terminal-header">
                    <span className="terminal-btn red"></span>
                    <span className="terminal-btn yellow"></span>
                    <span className="terminal-btn green"></span>
                    <span className="ml-4 text-xs">profile.img</span>
                  </div>
                  <div className="photo-terminal-content">
                    <div className="profile-photo-wrapper">
                      <div className="profile-photo">
                        <img 
                          src="https://avatars.githubusercontent.com/u/105096193?v=4" 
                          alt="Profile" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="photo-scanline"></div>
                    </div>
                    <p className="text-xs text-center text-[#00ffff] mt-3">
                      USER_ID: <span className="text-[#00ff41]">AKHIL-IS-WATCHING</span>
                    </p>
                  </div>
                </div>

                {/* Bio Content */}
                <div className="bio-content">
                  <h3 className="text-2xl font-bold text-[#00ffff] mb-4">
                    {'>'} SYSTEM_PROFILE_
                  </h3>
                  
                  <div className="bio-text text-[#e0e0e0]" style={{lineHeight: '1.8'}}>
                    <p style={{marginBottom: '1.5rem'}}>
                      <span className="text-[#ff00ff]">$</span> Senior blockchain developer with 5+ years of experience building decentralized applications and smart contract systems.
                    </p>
                    
                    <p style={{marginBottom: '1.5rem'}}>
                      <span className="text-[#ff00ff]">$</span> Specialized in DeFi protocols, NFT platforms, and cross-chain infrastructure. Passionate about creating secure, scalable, and innovative Web3 solutions.
                    </p>
                    
                    <p style={{marginBottom: '1.5rem'}}>
                      <span className="text-[#ff00ff]">$</span> Deep expertise in Solidity, Rust, and full-stack blockchain development. Committed to pushing the boundaries of what's possible in decentralized technology.
                    </p>

                    <div className="stats-grid" style={{marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem'}}>
                      <div className="stat-item" style={{border: '1px solid #00ffff', padding: '1rem', background: 'rgba(0, 255, 255, 0.05)'}}>
                        <p className="text-xs text-[#00ffff] mb-1">EXPERIENCE</p>
                        <p className="text-xl font-bold text-[#00ff41]">5+ Years</p>
                      </div>
                      <div className="stat-item" style={{border: '1px solid #00ffff', padding: '1rem', background: 'rgba(0, 255, 255, 0.05)'}}>
                        <p className="text-xs text-[#00ffff] mb-1">PROJECTS</p>
                        <p className="text-xl font-bold text-[#00ff41]">50+</p>
                      </div>
                      <div className="stat-item" style={{border: '1px solid #00ffff', padding: '1rem', background: 'rgba(0, 255, 255, 0.05)'}}>
                        <p className="text-xs text-[#00ffff] mb-1">CONTRACTS</p>
                        <p className="text-xl font-bold text-[#00ff41]">100+</p>
                      </div>
                      <div className="stat-item" style={{border: '1px solid #00ffff', padding: '1rem', background: 'rgba(0, 255, 255, 0.05)'}}>
                        <p className="text-xs text-[#00ffff] mb-1">AUDITS</p>
                        <p className="text-xl font-bold text-[#00ff41]">30+</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <p className="text-[#00ff41] text-sm text-center" style={{marginTop: '4rem'}}>
                $ profile_loaded_successfully
              </p>
            </div>
          </div>
        </div>
        
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        <div className="cyber-divider"></div>
        <div className="grid-bg"></div>
        <div className="cyber-glow cyber-glow-1"></div>
        <div className="cyber-glow cyber-glow-2"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto w-full" style={{padding: '5rem 4rem'}}>
          <div className="section-header justify-center mx-auto" style={{maxWidth: 'fit-content', marginBottom: '4rem'}}>
            <span className="section-number">03</span>
            <h2 className="section-title text-4xl md:text-6xl font-bold text-[#ff00ff] font-mono">
              {'<PROJECTS />'}
            </h2>
            <div className="section-line"></div>
          </div>

          <div className="terminal-window cyber-panel max-w-6xl mx-auto">
            <div className="terminal-header">
              <span className="terminal-btn red"></span>
              <span className="terminal-btn yellow"></span>
              <span className="terminal-btn green"></span>
              <span className="ml-4 text-xs">portfolio.sh</span>
              <span className="ml-auto text-xs text-[#00ff41]">⬢ DEPLOYED</span>
            </div>
            <div className="terminal-content font-mono" style={{padding: '4rem 4rem'}}>
              <p className="text-lg text-[#ff00ff]" style={{marginBottom: '3rem'}}>$ ./list_projects.sh --showcase</p>
              <p className="text-base text-[#00ffff]" style={{marginBottom: '4rem'}}>
                ━━━ LOADING PROJECT PORTFOLIO ━━━
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-3" style={{gap: '2.5rem'}}>
                <button
                  onClick={() => setSelectedProject('defi-exchange')}
                  className="project-card group"
                >
                  <div className="project-image-wrapper">
                    <svg className="project-icon w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 2.18l8 3.6v8.55c0 4.45-2.92 8.63-7 10.36V4.18zm-1 1.59v13.91c-4.08-1.73-7-5.91-7-10.36V7.78l7-3.01z"/>
                      <circle cx="12" cy="12" r="2" fill="currentColor"/>
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium text-center">DeFi Exchange</span>
                </button>

                <button
                  onClick={() => setSelectedProject('nft-marketplace')}
                  className="project-card group"
                >
                  <div className="project-image-wrapper">
                    <svg className="project-icon w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 2.18l8 3.6v8.55c0 4.45-2.92 8.63-7 10.36V4.18zm-1 1.59v13.91c-4.08-1.73-7-5.91-7-10.36V7.78l7-3.01z"/>
                      <circle cx="12" cy="12" r="2" fill="currentColor"/>
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium text-center">NFT Marketplace</span>
                </button>

                <button
                  onClick={() => setSelectedProject('dao-governance')}
                  className="project-card group"
                >
                  <div className="project-image-wrapper">
                    <svg className="project-icon w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 2.18l8 3.6v8.55c0 4.45-2.92 8.63-7 10.36V4.18zm-1 1.59v13.91c-4.08-1.73-7-5.91-7-10.36V7.78l7-3.01z"/>
                      <circle cx="12" cy="12" r="2" fill="currentColor"/>
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium text-center">DAO Governance</span>
                </button>

                <button
                  onClick={() => setSelectedProject('yield-optimizer')}
                  className="project-card group"
                >
                  <div className="project-image-wrapper">
                    <svg className="project-icon w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 2.18l8 3.6v8.55c0 4.45-2.92 8.63-7 10.36V4.18zm-1 1.59v13.91c-4.08-1.73-7-5.91-7-10.36V7.78l7-3.01z"/>
                      <circle cx="12" cy="12" r="2" fill="currentColor"/>
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium text-center">Yield Optimizer</span>
                </button>

                <button
                  onClick={() => setSelectedProject('bridge-protocol')}
                  className="project-card group"
                >
                  <div className="project-image-wrapper">
                    <svg className="project-icon w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 2.18l8 3.6v8.55c0 4.45-2.92 8.63-7 10.36V4.18zm-1 1.59v13.91c-4.08-1.73-7-5.91-7-10.36V7.78l7-3.01z"/>
                      <circle cx="12" cy="12" r="2" fill="currentColor"/>
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium text-center">Cross-Chain Bridge</span>
                </button>

                <button
                  onClick={() => setSelectedProject('staking-platform')}
                  className="project-card group"
                >
                  <div className="project-image-wrapper">
                    <svg className="project-icon w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 2.18l8 3.6v8.55c0 4.45-2.92 8.63-7 10.36V4.18zm-1 1.59v13.91c-4.08-1.73-7-5.91-7-10.36V7.78l7-3.01z"/>
                      <circle cx="12" cy="12" r="2" fill="currentColor"/>
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium text-center">Staking Platform</span>
                </button>
              </div>
              
              <p className="text-[#00ff41] text-sm text-center" style={{marginTop: '4rem'}}>
                $ click_any_project_to_view_details
              </p>
            </div>
          </div>
        </div>
        
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </section>

      {/* Experience Section */}
      <section id="experience" className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        <div className="cyber-divider"></div>
        <div className="grid-bg"></div>
        <div className="cyber-glow cyber-glow-1"></div>
        <div className="cyber-glow cyber-glow-2"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto w-full" style={{padding: '5rem 4rem'}}>
          <div className="section-header justify-center mx-auto" style={{maxWidth: 'fit-content', marginBottom: '4rem'}}>
            <span className="section-number">04</span>
            <h2 className="section-title text-4xl md:text-6xl font-bold text-[#ff00ff] font-mono">
              {'<EXPERIENCE />'}
            </h2>
            <div className="section-line"></div>
          </div>

          <div className="terminal-window cyber-panel max-w-5xl mx-auto">
            <div className="terminal-header">
              <span className="terminal-btn red"></span>
              <span className="terminal-btn yellow"></span>
              <span className="terminal-btn green"></span>
              <span className="ml-4 text-xs">career_timeline.sh</span>
              <span className="ml-auto text-xs text-[#00ff41]">⬢ VERIFIED</span>
            </div>
            <div className="terminal-content font-mono" style={{padding: '4rem 4rem'}}>
              <p className="text-lg text-[#ff00ff]" style={{marginBottom: '3rem'}}>$ ./list_companies.sh --format=visual</p>
              <p className="text-base text-[#00ffff]" style={{marginBottom: '4rem'}}>
                ━━━ LOADING CAREER HISTORY ━━━
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4" style={{gap: '2.5rem'}}>
                <button
                  onClick={() => setSelectedExperience('thefastway')}
                  className="company-logo-btn group"
                >
                  <div className="logo-wrapper">
                    <img 
                      src="https://thefastway.in/wp-content/uploads/2023/07/tfw-white-001.png" 
                      alt="TheFastWay"
                      className="company-logo"
                    />
                  </div>
                  <span className="text-sm mt-3 font-medium">TheFastWay</span>
                </button>

                <button
                  onClick={() => setSelectedExperience('astranova')}
                  className="company-logo-btn group"
                >
                  <div className="logo-wrapper">
                    <img 
                      src="https://astranova.world/favicon.ico" 
                      alt="AstraNova"
                      className="company-logo"
                    />
                  </div>
                  <span className="text-sm mt-3 font-medium">AstraNova</span>
                </button>

                <button
                  onClick={() => setSelectedExperience('dextrlabs')}
                  className="company-logo-btn group"
                >
                  <div className="logo-wrapper">
                    <img 
                      src="https://dextrlabs.com/ds-logo.svg" 
                      alt="DextrLabs"
                      className="company-logo"
                    />
                  </div>
                  <span className="text-sm mt-3 font-medium">DextrLabs</span>
                </button>

                <button
                  onClick={() => setSelectedExperience('plena')}
                  className="company-logo-btn group"
                >
                  <div className="logo-wrapper">
                    <img 
                      src="https://s1.coincarp.com/logo/1/plena-finance.png?style=72" 
                      alt="Plena Finance"
                      className="company-logo"
                    />
                  </div>
                  <span className="text-sm mt-3 font-medium">Plena Finance</span>
                </button>
              </div>
              
              <p className="text-[#00ff41] text-sm text-center" style={{marginTop: '4rem'}}>
                $ click_any_logo_to_view_details
              </p>
            </div>
          </div>
        </div>
        
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section id="techstack" className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        <div className="cyber-divider"></div>
        <div className="grid-bg"></div>
        <div className="cyber-glow cyber-glow-1"></div>
        <div className="cyber-glow cyber-glow-2"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto w-full" style={{padding: '5rem 4rem'}}>
          <div className="section-header justify-center mx-auto" style={{maxWidth: 'fit-content', marginBottom: '4rem'}}>
            <span className="section-number">05</span>
            <h2 className="section-title text-4xl md:text-6xl font-bold text-[#ff00ff] font-mono">
              {'<TECH_STACK />'}
            </h2>
            <div className="section-line"></div>
          </div>

          <div className="terminal-window cyber-panel max-w-6xl mx-auto">
            <div className="terminal-header">
              <span className="terminal-btn red"></span>
              <span className="terminal-btn yellow"></span>
              <span className="terminal-btn green"></span>
              <span className="ml-4 text-xs">technologies.sh</span>
              <span className="ml-auto text-xs text-[#00ff41]">⬢ LOADED</span>
            </div>
            <div className="terminal-content font-mono" style={{padding: '4rem 4rem'}}>
              <p className="text-lg text-[#ff00ff]" style={{marginBottom: '3rem'}}>$ ./display_skills.sh --format=marquee</p>
              <p className="text-base text-[#00ffff]" style={{marginBottom: '4rem'}}>
                ━━━ TECHNICAL EXPERTISE ━━━
              </p>
              
              <div 
                className="marquee-container"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                <div className={`marquee-track ${isPaused ? 'paused' : ''}`}>
                  {/* First set of items */}
                  {techStack.map((tech, index) => (
                    <div key={`tech-1-${index}`} className="tech-card-small">
                      <div className="tech-logo-wrapper-small">
                        <img 
                          src={tech.logo} 
                          alt={tech.name}
                          className="tech-logo-small"
                        />
                      </div>
                      <p className="tech-name-small text-xs mt-2 font-medium text-[#00ffff]">{tech.name}</p>
                    </div>
                  ))}
                  {/* Duplicate set for seamless loop */}
                  {techStack.map((tech, index) => (
                    <div key={`tech-2-${index}`} className="tech-card-small">
                      <div className="tech-logo-wrapper-small">
                        <img 
                          src={tech.logo} 
                          alt={tech.name}
                          className="tech-logo-small"
                        />
                      </div>
                      <p className="tech-name-small text-xs mt-2 font-medium text-[#00ffff]">{tech.name}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <p className="text-[#00ff41] text-sm text-center" style={{marginTop: '3rem'}}>
                $ auto_scroll: <span className="text-[#00ffff]">ACTIVE</span> | hover_to_pause
              </p>
            </div>
          </div>
        </div>
        
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        <div className="cyber-divider"></div>
        <div className="grid-bg"></div>
        <div className="cyber-glow cyber-glow-1"></div>
        <div className="cyber-glow cyber-glow-2"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto w-full" style={{padding: '5rem 4rem'}}>
          <div className="section-header justify-center mx-auto" style={{maxWidth: 'fit-content', marginBottom: '4rem'}}>
            <span className="section-number">06</span>
            <h2 className="section-title text-4xl md:text-6xl font-bold text-[#ff00ff] font-mono">
              {'<CONNECT />'}
            </h2>
            <div className="section-line"></div>
          </div>

          <div className="terminal-window cyber-panel max-w-5xl mx-auto">
            <div className="terminal-header">
              <span className="terminal-btn red"></span>
              <span className="terminal-btn yellow"></span>
              <span className="terminal-btn green"></span>
              <span className="ml-4 text-xs">connect.sh</span>
              <span className="ml-auto text-xs text-[#00ff41]">⬢ ENCRYPTED</span>
            </div>
            <div className="terminal-content font-mono" style={{padding: '4rem 4rem'}}>
              <p className="text-lg text-[#ff00ff]" style={{marginBottom: '3rem'}}>$ ./establish_connection.sh</p>
              <p className="text-base text-[#00ffff]" style={{marginBottom: '4rem'}}>
                ━━━ INITIALIZING SECURE CHANNELS ━━━
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4" style={{gap: '2.5rem'}}>
                <a 
                  href="https://github.com/akhil-is-watching" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn group"
                >
                  <div className="social-icon-wrapper">
                    <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium">GitHub</span>
                </a>

                <a 
                  href="https://x.com/0xAkhilPRaj" 
            target="_blank"
            rel="noopener noreferrer"
                  className="social-btn group"
                >
                  <div className="social-icon-wrapper">
                    <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium">Twitter</span>
                </a>

                <a 
                  href="https://linkedin.com/in/akhil-p-raj" 
            target="_blank"
            rel="noopener noreferrer"
                  className="social-btn group"
                >
                  <div className="social-icon-wrapper">
                    <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium">LinkedIn</span>
                </a>

                <a 
                  href="mailto:akhilpraj2k3@gmail.com" 
                  className="social-btn group"
                >
                  <div className="social-icon-wrapper">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="text-sm mt-3 font-medium">Email</span>
                </a>
              </div>
              
              <p className="text-[#00ff41] text-sm text-center" style={{marginTop: '4rem'}}>
                $ connection_status: <span className="text-[#00ffff]">READY</span>
              </p>
            </div>
          </div>
        </div>
        
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-[#0a0a0f] border-t-2 border-[#00ffff] overflow-hidden">
        <div className="cyber-divider"></div>
        <div className="grid-bg opacity-30"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-8 py-16">
          {/* Footer Content */}
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            {/* Brand Section */}
            <div>
              <h3 className="text-2xl font-bold text-[#ff00ff] mb-4 font-mono glitch" data-text="AKHIL PREMRAJ">
                AKHIL PREMRAJ
              </h3>
              <p className="text-[#00ffff] text-sm mb-4">
                Senior Blockchain Architect specializing in DeFi, NFTs, and Web3 innovation.
              </p>
              <div className="flex gap-2">
                <div className="status-indicator">
                  <span className="status-dot status-dot-green"></span>
                  <span className="text-xs">Available for Projects</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-bold text-[#00ffff] mb-4 font-mono">
                {'>'} QUICK_LINKS
              </h4>
              <ul className="space-y-2">
                <li>
                  <a href="#about" className="text-[#e0e0e0] hover:text-[#ff00ff] transition-colors text-sm">
                    {'>'} About Me
                  </a>
                </li>
                <li>
                  <a href="#projects" className="text-[#e0e0e0] hover:text-[#ff00ff] transition-colors text-sm">
                    {'>'} Projects
                  </a>
                </li>
                <li>
                  <a href="#experience" className="text-[#e0e0e0] hover:text-[#ff00ff] transition-colors text-sm">
                    {'>'} Experience
                  </a>
                </li>
                <li>
                  <a href="#techstack" className="text-[#e0e0e0] hover:text-[#ff00ff] transition-colors text-sm">
                    {'>'} Tech Stack
                  </a>
                </li>
                <li>
                  <a href="#contact" className="text-[#e0e0e0] hover:text-[#ff00ff] transition-colors text-sm">
                    {'>'} Contact
                  </a>
                </li>
              </ul>
            </div>

            {/* Connect Section */}
            <div>
              <h4 className="text-lg font-bold text-[#00ffff] mb-4 font-mono">
                {'>'} CONNECT
              </h4>
              <div className="flex gap-4 mb-6">
                <a 
                  href="https://github.com/akhil-is-watching" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-link"
                  aria-label="GitHub"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </a>
                <a 
                  href="https://x.com/0xAkhilPRaj" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-link"
                  aria-label="Twitter"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
                <a 
                  href="https://linkedin.com/in/akhil-p-raj" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-link"
                  aria-label="LinkedIn"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
                <a 
                  href="mailto:akhilpraj2k3@gmail.com"
                  className="footer-social-link"
                  aria-label="Email"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </a>
              </div>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="footer-back-to-top"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
                <span className="ml-2">BACK TO TOP</span>
              </button>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-[#00ffff] pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-[#00ffff] text-sm font-mono">
                $ echo "Built with <span className="text-[#ff00ff]">❤</span> using Next.js & Tailwind CSS"
              </p>
              <p className="text-[#00ffff] text-sm font-mono">
                © {mounted ? new Date().getFullYear() : '2024'} Akhil Premraj. All rights reserved.
              </p>
            </div>
            <div className="text-center mt-4">
              <p className="text-[#00ff41] text-xs font-mono">
                [ SYSTEM_STATUS: <span className="text-[#00ffff]">ONLINE</span> ] | [ UPTIME: <span className="text-[#00ffff]">99.9%</span> ] | [ LATENCY: <span className="text-[#00ffff]">LOW</span> ]
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Experience Modal */}
      {selectedExperience && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="terminal-window cyber-panel" style={{maxWidth: '800px', width: '90%'}}>
              <div className="terminal-header">
                <span className="terminal-btn red" onClick={closeModal}></span>
                <span className="terminal-btn yellow"></span>
                <span className="terminal-btn green"></span>
                <span className="ml-4 text-xs">experience_details.sh</span>
                <span className="ml-auto text-xs text-[#00ff41]">⬢ ACTIVE</span>
              </div>
              <div className="terminal-content terminal-scrollable font-mono" style={{padding: '3rem', maxHeight: '70vh', overflowY: 'auto'}}>
                <p className="text-lg text-[#ff00ff]" style={{marginBottom: '2rem'}}>
                  $ cat {selectedExperience}_experience.txt
                </p>
                
                <div style={{marginBottom: '2.5rem'}}>
                  <h3 className="text-2xl md:text-3xl font-bold text-[#00ffff]" style={{marginBottom: '0.5rem'}}>
                    {experiences[selectedExperience as keyof typeof experiences].name}
                  </h3>
                  <p className="text-lg text-[#ff00ff]" style={{marginBottom: '0.5rem'}}>
                    {experiences[selectedExperience as keyof typeof experiences].role}
                  </p>
                  <p className="text-sm text-[#00ff41]">
                    {experiences[selectedExperience as keyof typeof experiences].period}
                  </p>
                </div>

                <p className="text-base text-[#e0e0e0]" style={{marginBottom: '2rem', lineHeight: '1.8'}}>
                  {experiences[selectedExperience as keyof typeof experiences].description}
                </p>

                <div style={{marginBottom: '2rem'}}>
                  <p className="text-sm text-[#00ffff]" style={{marginBottom: '1rem'}}>
                    ━━━ KEY ACHIEVEMENTS ━━━
                  </p>
                  <ul style={{paddingLeft: '1.5rem'}}>
                    {experiences[selectedExperience as keyof typeof experiences].achievements.map((achievement, index) => (
                      <li key={index} className="text-base text-[#e0e0e0] cyber-bullet" style={{marginBottom: '0.75rem', lineHeight: '1.6'}}>
                        {achievement}
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="text-[#00ff41] text-sm" style={{marginTop: '2rem'}}>
                  $ press_ESC_or_click_outside_to_close
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Project Modal */}
      {selectedProject && (
        <div className="modal-overlay" onClick={closeProjectModal}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="terminal-window cyber-panel" style={{maxWidth: '900px', width: '90%'}}>
              <div className="terminal-header">
                <span className="terminal-btn red" onClick={closeProjectModal}></span>
                <span className="terminal-btn yellow"></span>
                <span className="terminal-btn green"></span>
                <span className="ml-4 text-xs">project_details.sh</span>
                <span className="ml-auto text-xs text-[#00ff41]">⬢ DEPLOYED</span>
              </div>
              <div className="terminal-content terminal-scrollable font-mono" style={{padding: '3rem', maxHeight: '70vh', overflowY: 'auto'}}>
                <p className="text-lg text-[#ff00ff]" style={{marginBottom: '2rem'}}>
                  $ cat {selectedProject}_README.md
                </p>
                
                <div style={{marginBottom: '2.5rem'}}>
                  <h3 className="text-2xl md:text-3xl font-bold text-[#00ffff]" style={{marginBottom: '0.5rem'}}>
                    {projects[selectedProject as keyof typeof projects].name}
                  </h3>
                  <p className="text-lg text-[#ff00ff]" style={{marginBottom: '0.5rem'}}>
                    {projects[selectedProject as keyof typeof projects].type}
                  </p>
                  <p className="text-sm text-[#00ff41]">
                    {projects[selectedProject as keyof typeof projects].period}
                  </p>
                </div>

                <p className="text-base text-[#e0e0e0]" style={{marginBottom: '2rem', lineHeight: '1.8'}}>
                  {projects[selectedProject as keyof typeof projects].description}
                </p>

                <div style={{marginBottom: '2rem'}}>
                  <p className="text-sm text-[#00ffff]" style={{marginBottom: '1rem'}}>
                    ━━━ TECHNOLOGIES USED ━━━
                  </p>
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem'}}>
                    {projects[selectedProject as keyof typeof projects].technologies.map((tech, index) => (
                      <span 
                        key={index} 
                        className="text-xs px-3 py-1"
                        style={{
                          background: 'rgba(0, 255, 255, 0.1)',
                          border: '1px solid #00ffff',
                          color: '#00ffff'
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{marginBottom: '2rem'}}>
                  <p className="text-sm text-[#00ffff]" style={{marginBottom: '1rem'}}>
                    ━━━ KEY FEATURES ━━━
                  </p>
                  <ul style={{paddingLeft: '1.5rem'}}>
                    {projects[selectedProject as keyof typeof projects].achievements.map((achievement, index) => (
                      <li key={index} className="text-base text-[#e0e0e0] cyber-bullet" style={{marginBottom: '0.75rem', lineHeight: '1.6'}}>
                        {achievement}
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{marginBottom: '2rem'}}>
                  <p className="text-sm text-[#00ffff]" style={{marginBottom: '1rem'}}>
                    ━━━ PROJECT METRICS ━━━
                  </p>
                  <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem'}}>
                    {Object.entries(projects[selectedProject as keyof typeof projects].metrics).map(([key, value], index) => (
                      <div 
                        key={index}
                        style={{
                          background: 'rgba(255, 0, 255, 0.1)',
                          border: '2px solid #ff00ff',
                          padding: '1rem',
                          textAlign: 'center'
                        }}
                      >
                        <p className="text-xs text-[#ff00ff]" style={{marginBottom: '0.5rem', textTransform: 'uppercase'}}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </p>
                        <p className="text-xl font-bold text-[#00ffff]">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[#00ff41] text-sm" style={{marginTop: '2rem'}}>
                  $ press_ESC_or_click_outside_to_close
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Viral Mascot */}
      {mascotVisible && (
        <div
          className={`viral-mascot ${mascotExploding ? 'exploding' : ''} ${mascotBehavior !== 'idle' ? mascotBehavior : ''}`}
          style={{
            left: `${mascotPosition.x}px`,
            top: `${mascotPosition.y}px`,
          }}
          onClick={handleMascotClick}
        >
          <div className="mascot-character">
            {mascotFace === 'teasing' ? '😜' : mascotFace === 'scared' ? '😱' : '🚀'}
          </div>
          {mascotExploding && (
            <div className="explosion-effect">
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
              <div className="explosion-particle"></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

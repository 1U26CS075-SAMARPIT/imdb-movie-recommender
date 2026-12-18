import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';

const DEFAULT_POSTERS = [
  { title: 'The Godfather', poster: 'https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMDEwNWU@._V1_QL75_UX1000_CR0,0,1000,1480_.jpg' },
  { title: 'The Dark Knight', poster: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_QL75_UX1000_CR0,0,1000,1480_.jpg' },
  { title: 'Inception', poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_QL75_UX1000_CR0,0,1000,1480_.jpg' },
  { title: 'Interstellar', poster: 'https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDktN2IxOS00OGEyLWFmMjktY2FiMmZkNWIyODZiXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_QL75_UX1000_CR0,0,1000,1480_.jpg' },
  { title: 'Fight Club', poster: 'https://m.media-amazon.com/images/M/MV5BOTgyOGQ1NDItNGU3NG00MjQ5LTlhMjktNjEwY2Q2NjY1MzAwXkEyXkFqcGdeQXVyMjUzOTY1NTc@._V1_QL75_UX1000_CR0,0,1000,1480_.jpg' },
  { title: 'Pulp Fiction', poster: 'https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItYzViMjE3YzI5MjljXkEyXkFqcGdeQXVyNzkwMDEwNWU@._V1_QL75_UX1000_CR0,0,1000,1480_.jpg' }
];

function PosterRing({ movies = [] }) {
  const groupRef = useRef();

  const items = movies.length >= 6
    ? movies.slice(0, 8).map(m => ({ title: m.title, poster: m.poster_link }))
    : DEFAULT_POSTERS;

  const count = items.length;
  const radius = 5.2;

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.2, 0]}>
      {items.map((item, i) => {
        const angle = (i / count) * Math.PI * 2;
        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius;

        return (
          <group key={i} position={[x, 0, z]} rotation={[0, angle + Math.PI, 0]}>
            <Float speed={2} rotationIntensity={0.1} floatIntensity={0.3}>
              <Html
                transform
                occlude
                distanceFactor={7}
                position={[0, 0, 0]}
                style={{
                  width: '220px',
                  height: '320px',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  border: '2px solid rgba(197, 160, 89, 0.4)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.8)',
                  background: '#0a0a0a',
                  transition: 'transform 0.3s ease',
                  pointerEvents: 'auto',
                  cursor: 'pointer'
                }}
                className="group hover:scale-105"
              >
                <div
                  className="w-full h-full relative flex flex-col justify-end p-3"
                  onClick={() => {
                    window.location.href = `/search?q=${encodeURIComponent(item.title)}`;
                  }}
                >
                  <img
                    src={item.poster}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'https://m.media-amazon.com/images/M/MV5BMDFkYTc0MGEtZmNhMC00ZDIzLWFmNTEtODM1ZmRlYWMwMWFmXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_UX670_CR0,0,670,990_AL_.jpg';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-90" />
                  <span className="relative z-10 text-[11px] font-cinematic font-bold text-[#e6d5b8] tracking-widest text-center drop-shadow-md">
                    {item.title}
                  </span>
                </div>
              </Html>
            </Float>
          </group>
        );
      })}
    </group>
  );
}

function DustParticles() {
  const pointsRef = useRef();
  const particleCount = 150;

  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 15;
    positions[i + 1] = (Math.random() - 0.5) * 10;
    positions[i + 2] = (Math.random() - 0.5) * 15;
  }

  useFrame((state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attachObject={['attributes', 'position']}
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#c5a059"
        transparent
        opacity={0.6}
      />
    </points>
  );
}

export default function CinemaCanvas({ movies }) {
  return (
    <div className="absolute inset-0 pointer-events-auto z-0">
      <Canvas
        camera={{ position: [0, 0, 7.5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={2.0} />
        <pointLight position={[10, 10, 10]} intensity={2} color="#e6d5b8" />
        <directionalLight position={[0, 5, 5]} intensity={1.5} color="#c5a059" />

        <PosterRing movies={movies} />
        <DustParticles />
      </Canvas>
    </div>
  );
}

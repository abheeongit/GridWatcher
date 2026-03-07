/**
 * Globe Component for GridWatcher
 * 3D Earth with realistic NASA textures and event markers
 */

import { useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from 'react';
import * as THREE from 'three';
import { EVENT_CATEGORIES, EARTH_TEXTURES } from '../../config/api';
import './Globe.css';

const Globe = forwardRef(({ events, onMarkerClick, onMarkerHover, onCountryHover, onCountryClick, selectedCountry, greenEffectEnabled = true, globeMode = 'tactical' }, ref) => {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const globeRef = useRef(null);
  const cloudsRef = useRef(null);
  const markerGroupRef = useRef(null);
  const flightPathsRef = useRef(null);
  const starsRef = useRef(null);
  const atmosphereRef = useRef(null);
  const countryMeshesRef = useRef(null);
  const borderGroupRef = useRef(null);
  const animationIdRef = useRef(null);
  const autoRotateRef = useRef(true);
  const isDraggingRef = useRef(false);
  const previousMouseRef = useRef({ x: 0, y: 0 });
  const mouseDownRef = useRef({ x: 0, y: 0 });
  const targetRotationRef = useRef({ x: 0, y: 0 });
  const currentRotationRef = useRef({ x: 0, y: 0 });
  const targetZoomRef = useRef(2.5);
  const currentZoomRef = useRef(2.5);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const hoveredMarkerRef = useRef(null);
  const hoveredCountryRef = useRef(null);
  const textureLoaderRef = useRef(new THREE.TextureLoader());
  const selectedCountryRef = useRef(null);
  const trackedFlightRef = useRef(null);
  const trackingArcRef = useRef(null);
  const trackingCrosshairRef = useRef(null);
  const satTrackingRef = useRef(false);
  const satTrackTargetRef = useRef(null);
  const flightTrailRef = useRef({}); // Store trail history per flight id
  const loadedTexturesRef = useRef({}); // Cache loaded textures for mode switching
  const countryBorderDataRef = useRef(null); // Cache GeoJSON data

  // Update selectedCountryRef and highlight/unhighlight
  useEffect(() => {
    selectedCountryRef.current = selectedCountry;
    
    if (countryMeshesRef.current) {
      countryMeshesRef.current.children.forEach(mesh => {
        if (mesh.userData.countryName === selectedCountry) {
          mesh.material.opacity = 0.3; // Selected opacity
          mesh.material.color.setHex(0x00ff41); // HUD Green
          // Reset when hovering over it
        } else {
          mesh.material.opacity = 0; // Default hidden
          mesh.material.color.setHex(0x00ff44);
        }
      });
    }
  }, [selectedCountry]);

  // Convert lat/lng to 3D position
  const latLngToVector3 = useCallback((lat, lng, radius = 1.02) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
  }, []);

  // Compute correct Euler XYZ rotation to center a lat/lng on the camera
  const computeFocusRotation = useCallback((lat, lng) => {
    const p = latLngToVector3(lat, lng, 1);
    return {
      x: Math.atan2(p.y, p.z),
      y: Math.atan2(-p.x, Math.sqrt(p.y * p.y + p.z * p.z)),
    };
  }, [latLngToVector3]);

  // Initialize Three.js scene
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const loader = textureLoaderRef.current;
    loader.setCrossOrigin('anonymous');

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = currentZoomRef.current;
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000510, 1);
    rendererRef.current = renderer;

    // Create starfield
    const starsGeometry = new THREE.BufferGeometry();
    const starsVertices = [];
    const starColors = [];
    for (let i = 0; i < 15000; i++) {
      const x = (Math.random() - 0.5) * 200;
      const y = (Math.random() - 0.5) * 200;
      const z = (Math.random() - 0.5) * 200;
      const distance = Math.sqrt(x * x + y * y + z * z);
      if (distance > 15) {
        starsVertices.push(x, y, z);
        const colorVariation = 0.8 + Math.random() * 0.2;
        starColors.push(colorVariation, colorVariation, 0.9 + Math.random() * 0.1);
      }
    }
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    starsGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
    
    const starsMaterial = new THREE.PointsMaterial({
      size: 0.008,
      transparent: true,
      opacity: 0.9,
      vertexColors: true,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
    starsRef.current = stars;

    // Create Earth globe with NASA textures - Dark Military Style
    const globeGeometry = new THREE.SphereGeometry(1, 128, 128);
    const earthMaterial = new THREE.MeshPhongMaterial({
      shininess: 8,
      transparent: false,
      color: 0xaaaaaa, // Moderately bright to show texture detail
      emissive: 0x001100, // Slight green night glow
    });

    // Load and cache all textures for mode switching (with fallback chain)
    const loadAndCache = (key, url, onLoad, fallbackUrl) => {
      if (loadedTexturesRef.current[key]) {
        onLoad(loadedTexturesRef.current[key]);
        return;
      }
      loader.load(url, (texture) => {
        loadedTexturesRef.current[key] = texture;
        onLoad(texture);
      }, undefined, (err) => {
        console.warn(`Failed to load ${key} from primary, trying fallback:`, err);
        if (fallbackUrl) {
          loader.load(fallbackUrl, (texture) => {
            loadedTexturesRef.current[key] = texture;
            onLoad(texture);
          }, undefined, (err2) => console.warn(`Fallback for ${key} also failed:`, err2));
        }
      });
    };

    // Load night texture for tactical look (default) - 4K with fallback
    loadAndCache('nightMap', EARTH_TEXTURES.nightMap, (texture) => {
      if (THREE.SRGBColorSpace !== undefined) {
        texture.colorSpace = THREE.SRGBColorSpace;
      }
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      earthMaterial.map = texture;
      earthMaterial.needsUpdate = true;
    }, EARTH_TEXTURES.nightMapFallback);

    // Pre-load day/satellite texture in background - 4K with fallback
    loadAndCache('dayMap', EARTH_TEXTURES.dayMap, (texture) => {
      if (THREE.SRGBColorSpace !== undefined) {
        texture.colorSpace = THREE.SRGBColorSpace;
      }
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    }, EARTH_TEXTURES.dayMapFallback);

    // Load bump map for terrain
    loadAndCache('bumpMap', EARTH_TEXTURES.bumpMap, (texture) => {
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      earthMaterial.bumpMap = texture;
      earthMaterial.bumpScale = 0.05;
      earthMaterial.needsUpdate = true;
    });

    // Load specular map for water reflection
    loadAndCache('specularMap', EARTH_TEXTURES.specularMap, (texture) => {
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      earthMaterial.specularMap = texture;
      earthMaterial.specular = new THREE.Color(0x444444);
      earthMaterial.needsUpdate = true;
    });

    const globe = new THREE.Mesh(globeGeometry, earthMaterial);
    scene.add(globe);
    globeRef.current = globe;

    // Add cloud layer
    const cloudGeometry = new THREE.SphereGeometry(1.012, 64, 64);
    const cloudMaterial = new THREE.MeshPhongMaterial({
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    // Load high-quality static cloud texture (locally hosted with CDN fallback)
    loadAndCache('cloudsMap', EARTH_TEXTURES.cloudsMap, (texture) => {
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      cloudMaterial.map = texture;
      cloudMaterial.alphaMap = texture;
      cloudMaterial.needsUpdate = true;
    }, EARTH_TEXTURES.cloudsMapFallback);

    const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
    scene.add(clouds);
    cloudsRef.current = clouds;

    // Atmosphere glow
    const atmosphereGeometry = new THREE.SphereGeometry(1.15, 64, 64);
    const atmosphereMaterial = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
          // Green/Cyan atmosphere glow for tactical HUD look
          vec3 color = mix(vec3(0.0, 1.0, 0.5), vec3(0.0, 0.4, 0.2), intensity);
          gl_FragColor = vec4(color, intensity * 0.8);
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    scene.add(atmosphere);
    atmosphereRef.current = atmosphere;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x333333, 0.5);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2);
    sunLight.position.set(5, 3, 5);
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x362d1e, 0.3);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x6699ff, 0.5);
    rimLight.position.set(-5, 0, -5);
    scene.add(rimLight);

    // Marker group
    const markerGroup = new THREE.Group();
    scene.add(markerGroup);
    markerGroupRef.current = markerGroup;

    // Flight paths group
    const flightPaths = new THREE.Group();
    scene.add(flightPaths);
    flightPathsRef.current = flightPaths;

    // Tracking arc group (for flight path projection)
    const trackingArc = new THREE.Group();
    scene.add(trackingArc);
    trackingArcRef.current = trackingArc;

    // Tracking crosshair group (for SAT tracking overlay)
    const trackingCrosshair = new THREE.Group();
    scene.add(trackingCrosshair);
    trackingCrosshairRef.current = trackingCrosshair;

    // Country meshes group for interaction
    const countryMeshes = new THREE.Group();
    globe.add(countryMeshes);
    countryMeshesRef.current = countryMeshes;

    // Fetch and draw country borders + create interactive meshes
    const loadBorders = async () => {
      try {
        const response = await fetch('https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_admin_0_countries.geojson');
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        countryBorderDataRef.current = data;
        
        // Bright, crisp border material
        const borderMaterialDefault = new THREE.LineBasicMaterial({ 
          color: 0x00ff66,
          transparent: true, 
          opacity: 0.75,
          linewidth: 1,
          depthWrite: false,
        });
        
        const borderGroup = new THREE.Group();
        borderGroupRef.current = borderGroup;
        
        // Helper to convert coords to Vector3 points
        const getPoints = (polygon, radius = 1.002) => {
          const points = [];
          const step = polygon.length > 200 ? 2 : 1;
          for (let i = 0; i < polygon.length; i += step) {
            const [lng, lat] = polygon[i];
            const phi = (90 - lat) * (Math.PI / 180);
            const theta = (lng + 180) * (Math.PI / 180);
            points.push(new THREE.Vector3(
              -radius * Math.sin(phi) * Math.cos(theta),
              radius * Math.cos(phi),
              radius * Math.sin(phi) * Math.sin(theta)
            ));
          }
          return points;
        };

        // Helper to create a mesh from polygon points using triangulation
        const createCountryMesh = (points, countryName) => {
          if (points.length < 3) return null;
          const vertices = [];
          const centroid = new THREE.Vector3();
          points.forEach(p => centroid.add(p));
          centroid.divideScalar(points.length);
          centroid.normalize().multiplyScalar(1.001);
          
          for (let i = 0; i < points.length - 1; i++) {
            vertices.push(centroid.x, centroid.y, centroid.z);
            vertices.push(points[i].x, points[i].y, points[i].z);
            vertices.push(points[i + 1].x, points[i + 1].y, points[i + 1].z);
          }
          
          const geometry = new THREE.BufferGeometry();
          geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
          geometry.computeVertexNormals();
          
          const material = new THREE.MeshBasicMaterial({
            color: 0x00ff44,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false
          });
          
          const mesh = new THREE.Mesh(geometry, material);
          mesh.userData.countryName = countryName;
          mesh.userData.isCountry = true;
          return mesh;
        };

        data.features.forEach(feature => {
          const geometry = feature.geometry;
          if (!geometry) return;
          
          const countryName = feature.properties?.name || feature.properties?.NAME || feature.properties?.ADMIN || 'Unknown';
          
          const shapes = [];
          if (geometry.type === 'Polygon') {
            shapes.push(geometry.coordinates);
          } else if (geometry.type === 'MultiPolygon') {
            shapes.push(...geometry.coordinates);
          }
          
          // Per-country border group for hover highlighting
          const countryBorderGroup = new THREE.Group();
          countryBorderGroup.userData.countryName = countryName;
          
          shapes.forEach(shape => {
            shape.forEach((ring, ringIndex) => {
              const points = getPoints(ring);
              
              // Draw border lines with per-country material so they can be highlighted individually
              const lineMat = borderMaterialDefault.clone();
              lineMat.userData = { countryName };
              const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
              const line = new THREE.Line(lineGeometry, lineMat);
              line.userData.countryName = countryName;
              countryBorderGroup.add(line);
              
              // Create clickable mesh only for outer ring (first ring)
              if (ringIndex === 0) {
                const countryMesh = createCountryMesh(points, countryName);
                if (countryMesh) {
                  countryMeshes.add(countryMesh);
                }
              }
            });
          });
          
          borderGroup.add(countryBorderGroup);
        });
        
        // Add borders to globe
        globe.add(borderGroup);
      } catch (e) {
        console.warn("Failed to load country borders", e);
      }
    };
    
    // Start loading borders
    loadBorders();

    // Animation loop with frame timing
    let lastTime = performance.now();
    let flightUpdateIndex = 0;
    const FLIGHTS_PER_FRAME = 100; // Update 100 flights per frame for performance
    
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      const now = performance.now();
      const deltaTime = (now - lastTime) / 1000; // seconds
      lastTime = now;

      if (autoRotateRef.current && !isDraggingRef.current) {
        targetRotationRef.current.y += 0.0008;
      }

      currentRotationRef.current.x += (targetRotationRef.current.x - currentRotationRef.current.x) * 0.05;
      currentRotationRef.current.y += (targetRotationRef.current.y - currentRotationRef.current.y) * 0.05;
      currentZoomRef.current += (targetZoomRef.current - currentZoomRef.current) * 0.05;

      if (globeRef.current) {
        globeRef.current.rotation.x = currentRotationRef.current.x;
        globeRef.current.rotation.y = currentRotationRef.current.y;
      }

      if (cloudsRef.current) {
        cloudsRef.current.rotation.x = currentRotationRef.current.x;
        cloudsRef.current.rotation.y = currentRotationRef.current.y + 0.0003;
      }

      if (markerGroupRef.current) {
        markerGroupRef.current.rotation.x = currentRotationRef.current.x;
        markerGroupRef.current.rotation.y = currentRotationRef.current.y;
      }

      if (flightPathsRef.current) {
        flightPathsRef.current.rotation.x = currentRotationRef.current.x;
        flightPathsRef.current.rotation.y = currentRotationRef.current.y;
      }

      if (trackingArcRef.current) {
        trackingArcRef.current.rotation.x = currentRotationRef.current.x;
        trackingArcRef.current.rotation.y = currentRotationRef.current.y;
      }

      if (trackingCrosshairRef.current) {
        trackingCrosshairRef.current.rotation.x = currentRotationRef.current.x;
        trackingCrosshairRef.current.rotation.y = currentRotationRef.current.y;
      }

      camera.position.z = currentZoomRef.current;

      // Animate markers with batched flight updates
      const time = Date.now() * 0.002;
      const markers = markerGroupRef.current?.children || [];
      const flightMarkers = markers.filter(m => m.userData.isFlight);
      const nonFlightMarkers = markers.filter(m => !m.userData.isFlight);
      
      // Update only a batch of flights per frame for performance
      const flightCount = flightMarkers.length;
      if (flightCount > 0) {
        const endIndex = Math.min(flightUpdateIndex + FLIGHTS_PER_FRAME, flightCount);
        for (let i = flightUpdateIndex; i < endIndex; i++) {
          const marker = flightMarkers[i];
          if (marker.userData.velocity > 0) {
            const velocity = marker.userData.velocity;
            const heading = marker.userData.heading;
            let lat = marker.userData.lat;
            let lng = marker.userData.lng;
            
            // Calculate movement (scaled for visibility)
            const speedFactor = velocity * deltaTime * 0.0005;
            const headingRad = heading * Math.PI / 180;
            
            lat += Math.cos(headingRad) * speedFactor;
            lng += Math.sin(headingRad) * speedFactor;
            
            // Wrap coordinates
            if (lng > 180) lng -= 360;
            if (lng < -180) lng += 360;
            lat = Math.max(-85, Math.min(85, lat));
            
            marker.userData.lat = lat;
            marker.userData.lng = lng;
            
            // Update position
            const phi = (90 - lat) * (Math.PI / 180);
            const theta = (lng + 180) * (Math.PI / 180);
            const radius = 1.02;
            marker.position.set(
              -radius * Math.sin(phi) * Math.cos(theta),
              radius * Math.cos(phi),
              radius * Math.sin(phi) * Math.sin(theta)
            );
            marker.lookAt(0, 0, 0);
            
            // Rotate plane to heading
            if (marker.children[0]) {
              marker.children[0].rotation.z = -headingRad + Math.PI / 2;
            }
          }
        }
        flightUpdateIndex = endIndex >= flightCount ? 0 : endIndex;
      }
      
      // Pulse animation for non-flight markers
      nonFlightMarkers.forEach(marker => {
        marker.children.forEach(child => {
          if (child.userData.isPulse) {
            const scale = 1 + Math.sin(time + (marker.userData.phaseOffset || 0)) * 0.5;
            child.scale.set(scale, scale, 1);
            child.material.opacity = 0.8 - Math.sin(time) * 0.4;
          }
        });
      });

      // Update tracked flight visuals (throttled - only every 5 frames)
      if (trackedFlightRef.current && trackingArcRef.current) {
        if (!trackingArcRef.current._frameSkip) trackingArcRef.current._frameSkip = 0;
        trackingArcRef.current._frameSkip++;
        if (trackingArcRef.current._frameSkip >= 5) {
          trackingArcRef.current._frameSkip = 0;
        // Find the tracked flight marker
        const trackedId = trackedFlightRef.current;
        const trackedMarker = flightMarkers.find(m => m.userData.event?.id === trackedId);
        if (trackedMarker) {
          // Clear old arc
          while (trackingArcRef.current.children.length > 0) {
            const child = trackingArcRef.current.children[0];
            child.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); });
            trackingArcRef.current.remove(child);
          }

          const lat = trackedMarker.userData.lat;
          const lng = trackedMarker.userData.lng;
          const heading = trackedMarker.userData.heading || 0;
          const velocity = trackedMarker.userData.velocity || 200;

          // Record trail breadcrumbs (store last 60 positions, once every ~10 frames)
          if (!flightTrailRef.current[trackedId]) {
            flightTrailRef.current[trackedId] = { points: [], frameCount: 0 };
          }
          const trail = flightTrailRef.current[trackedId];
          trail.frameCount++;
          if (trail.frameCount % 10 === 0) {
            trail.points.push({ lat, lng });
            if (trail.points.length > 60) trail.points.shift();
          }

          // Draw trail (history path behind the plane)
          if (trail.points.length >= 2) {
            const trailVectors = trail.points.map(p => {
              const phi2 = (90 - p.lat) * (Math.PI / 180);
              const theta2 = (p.lng + 180) * (Math.PI / 180);
              return new THREE.Vector3(
                -1.019 * Math.sin(phi2) * Math.cos(theta2),
                1.019 * Math.cos(phi2),
                1.019 * Math.sin(phi2) * Math.sin(theta2)
              );
            });
            const trailGeo = new THREE.BufferGeometry().setFromPoints(trailVectors);
            const trailMat = new THREE.LineBasicMaterial({
              color: 0x22c55e,
              transparent: true,
              opacity: 0.35,
            });
            const trailLine = new THREE.Line(trailGeo, trailMat);
            trackingArcRef.current.add(trailLine);
          }

          // Project path forward (arc of ~40 points along heading)
          const arcPoints = [];
          const headingRad = heading * Math.PI / 180;
          const arcSteps = 40;
          for (let s = 0; s <= arcSteps; s++) {
            const dist = s * (velocity * 0.002); // scale for visibility
            const pLat = lat + Math.cos(headingRad) * dist;
            const pLng = lng + Math.sin(headingRad) * dist;
            const clampedLat = Math.max(-85, Math.min(85, pLat));
            const phi2 = (90 - clampedLat) * (Math.PI / 180);
            const theta2 = (pLng + 180) * (Math.PI / 180);
            arcPoints.push(new THREE.Vector3(
              -1.021 * Math.sin(phi2) * Math.cos(theta2),
              1.021 * Math.cos(phi2),
              1.021 * Math.sin(phi2) * Math.sin(theta2)
            ));
          }

          // Dashed tracking line
          const arcGeometry = new THREE.BufferGeometry().setFromPoints(arcPoints);
          const arcMaterial = new THREE.LineDashedMaterial({
            color: 0x00ff41,
            dashSize: 0.02,
            gapSize: 0.01,
            transparent: true,
            opacity: 0.7,
          });
          const arcLine = new THREE.Line(arcGeometry, arcMaterial);
          arcLine.computeLineDistances();
          trackingArcRef.current.add(arcLine);

          // Destination marker (diamond at end of path)
          const destPoint = arcPoints[arcPoints.length - 1];
          const diamondShape = new THREE.Shape();
          diamondShape.moveTo(0, 0.008);
          diamondShape.lineTo(0.006, 0);
          diamondShape.lineTo(0, -0.008);
          diamondShape.lineTo(-0.006, 0);
          diamondShape.lineTo(0, 0.008);
          const diamondGeo = new THREE.ShapeGeometry(diamondShape);
          const diamondMat = new THREE.MeshBasicMaterial({ color: 0x00ff41, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
          const diamond = new THREE.Mesh(diamondGeo, diamondMat);
          diamond.position.copy(destPoint);
          diamond.lookAt(0, 0, 0);
          trackingArcRef.current.add(diamond);

          // Pulsing ring at destination
          const destRing = new THREE.Mesh(
            new THREE.RingGeometry(0.012, 0.016, 16),
            new THREE.MeshBasicMaterial({ color: 0x00ff41, transparent: true, opacity: 0.3 + Math.sin(time) * 0.3, side: THREE.DoubleSide })
          );
          destRing.position.copy(destPoint);
          destRing.lookAt(0, 0, 0);
          trackingArcRef.current.add(destRing);

          // Origin marker (small square at current position)
          const originPoint = arcPoints[0];
          const originGeo = new THREE.RingGeometry(0.005, 0.009, 4);
          const originMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
          const originMesh = new THREE.Mesh(originGeo, originMat);
          originMesh.position.copy(originPoint);
          originMesh.lookAt(0, 0, 0);
          trackingArcRef.current.add(originMesh);
        }
        } // end frameSkip check
      }

      // SAT tracking - follow the target (search ALL markers, not just flights)
      if (satTrackingRef.current && satTrackTargetRef.current) {
        const targetId = satTrackTargetRef.current;
        const targetMarker = markers.find(m => m.userData.event?.id === targetId);
        if (targetMarker) {
          // Get live lat/lng (for flights it's animated, for others use original)
          const lat = targetMarker.userData.lat ?? targetMarker.userData.event?.lat;
          const lng = targetMarker.userData.lng ?? targetMarker.userData.event?.lng;
          if (lat != null && lng != null) {
          const focus = computeFocusRotation(lat, lng);
          // Smoothly follow - use stronger lerp for snappier tracking
          targetRotationRef.current.y += (focus.y - targetRotationRef.current.y) * 0.06;
          targetRotationRef.current.x += (focus.x - targetRotationRef.current.x) * 0.06;

          // Update crosshair at target position (throttled - every 5 frames)
          if (!trackingCrosshairRef.current._frameSkip) trackingCrosshairRef.current._frameSkip = 0;
          trackingCrosshairRef.current._frameSkip++;
          if (trackingCrosshairRef.current._frameSkip >= 5) {
            trackingCrosshairRef.current._frameSkip = 0;
          while (trackingCrosshairRef.current.children.length > 0) {
            const child = trackingCrosshairRef.current.children[0];
            child.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); });
            trackingCrosshairRef.current.remove(child);
          }

          const pos = targetMarker.position.clone().normalize().multiplyScalar(1.025);

          // Crosshair outer ring
          const crossRing = new THREE.Mesh(
            new THREE.RingGeometry(0.025, 0.028, 32),
            new THREE.MeshBasicMaterial({ color: 0x00ff41, transparent: true, opacity: 0.6 + Math.sin(time * 2) * 0.3, side: THREE.DoubleSide })
          );
          crossRing.position.copy(pos);
          crossRing.lookAt(0, 0, 0);
          trackingCrosshairRef.current.add(crossRing);

          // Crosshair inner ring  
          const innerRing = new THREE.Mesh(
            new THREE.RingGeometry(0.008, 0.010, 32),
            new THREE.MeshBasicMaterial({ color: 0x00ff41, transparent: true, opacity: 0.8, side: THREE.DoubleSide })
          );
          innerRing.position.copy(pos);
          innerRing.lookAt(0, 0, 0);
          trackingCrosshairRef.current.add(innerRing);

          // Crosshair lines (4 tick marks)
          const tickLength = 0.015;
          const tickGap = 0.012;
          const tickDirs = [
            [0, 1], [0, -1], [1, 0], [-1, 0]
          ];
          tickDirs.forEach(([dx, dy]) => {
            const pts = [
              new THREE.Vector3(dx * tickGap, dy * tickGap, 0),
              new THREE.Vector3(dx * (tickGap + tickLength), dy * (tickGap + tickLength), 0)
            ];
            const tickGeo = new THREE.BufferGeometry().setFromPoints(pts);
            const tickLine = new THREE.Line(tickGeo, new THREE.LineBasicMaterial({ color: 0x00ff41, transparent: true, opacity: 0.9 }));
            tickLine.position.copy(pos);
            tickLine.lookAt(0, 0, 0);
            trackingCrosshairRef.current.add(tickLine);
          });
          } // end frameSkip check
          }
        } else {
          // Target lost
          satTrackingRef.current = false;
          satTrackTargetRef.current = null;
        }
      }

      if (starsRef.current) {
        starsRef.current.rotation.y += 0.00005;
        starsRef.current.rotation.x += 0.00002;
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
      renderer.dispose();
    };
  }, []);

  // Update markers when events change
  useEffect(() => {
    if (!markerGroupRef.current) return;

    // Clear existing markers
    while (markerGroupRef.current.children.length > 0) {
      const marker = markerGroupRef.current.children[0];
      marker.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      markerGroupRef.current.remove(marker);
    }

    // Add markers for each event
    const activeFlightIds = new Set();
    events.forEach((event, index) => {
      const category = EVENT_CATEGORIES[event.category];
      const color = category?.color || 0xffffff;
      const isFlight = event.category === 'flight';

      const markerGroup = new THREE.Group();
      markerGroup.userData = { eventId: event.id, event, phaseOffset: index * 0.5 };

      if (isFlight) {
        activeFlightIds.add(event.id);
        // Flight marker - High-tech Fighter Jet Silhouette
        const planeShape = new THREE.Shape();
        
        // Sleek "Stealth Fighter" Delta Wing Shape
        planeShape.moveTo(0, 0.022);       // Nose Tip
        
        // Right Side
        planeShape.lineTo(0.003, 0.008);   // Cockpit Shoulder
        planeShape.lineTo(0.016, -0.012);  // Right Wing Tip (Swept back)
        planeShape.lineTo(0.004, -0.012);  // Wing-Body Join
        planeShape.lineTo(0.006, -0.018);  // Right Tail Fin
        planeShape.lineTo(0.002, -0.018);  // Right Engine
        planeShape.lineTo(0, -0.015);      // Center Exhaust Notch
        
        // Left Side (Mirrored)
        planeShape.lineTo(-0.002, -0.018); // Left Engine
        planeShape.lineTo(-0.006, -0.018); // Left Tail Fin
        planeShape.lineTo(-0.004, -0.012); // Wing-Body Join
        planeShape.lineTo(-0.016, -0.012); // Left Wing Tip
        planeShape.lineTo(-0.003, 0.008);  // Cockpit Shoulder
        
        planeShape.lineTo(0, 0.022);       // Close Loop
        
        const planeGeometry = new THREE.ShapeGeometry(planeShape);
        const planeMaterial = new THREE.MeshBasicMaterial({
          color: color,
          transparent: true,
          opacity: 1.0,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending, // HUD Glow effect
          depthWrite: false
        });
        const plane = new THREE.Mesh(planeGeometry, planeMaterial);
        
        // Store flight data for animation
        markerGroup.userData.isFlight = true;
        markerGroup.userData.velocity = event.velocity || 0; // m/s
        markerGroup.userData.heading = event.heading || 0;
        markerGroup.userData.lat = event.lat;
        markerGroup.userData.lng = event.lng;
        
        markerGroup.add(plane);
      } else {
        // Standard event marker - optimized geometry
        const size = event.category === 'conflict' ? 0.02 : 0.015;
        
        // Store lat/lng for SAT tracking
        markerGroup.userData.lat = event.lat;
        markerGroup.userData.lng = event.lng;

        const inner = new THREE.Mesh(
          new THREE.SphereGeometry(size, 8, 8), // Reduced segments for performance
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 })
        );
        markerGroup.add(inner);

        const outer = new THREE.Mesh(
          new THREE.RingGeometry(size * 1.5, size * 2.5, 16), // Reduced segments
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
        );
        outer.lookAt(new THREE.Vector3(0, 0, 0));
        markerGroup.add(outer);

        if (event.category !== 'news') {
          const pulse = new THREE.Mesh(
            new THREE.RingGeometry(size * 1.3, size * 1.6, 16), // Reduced segments
            new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide })
          );
          pulse.lookAt(new THREE.Vector3(0, 0, 0));
          pulse.userData.isPulse = true;
          markerGroup.add(pulse);
        }

        // Danger zone for conflicts
        if (event.category === 'conflict') {
          const dangerZone = new THREE.Mesh(
            new THREE.RingGeometry(0.04, 0.06, 32),
            new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
          );
          dangerZone.lookAt(new THREE.Vector3(0, 0, 0));
          markerGroup.add(dangerZone);
        }
      }

      const position = latLngToVector3(event.lat, event.lng);
      markerGroup.position.copy(position);
      markerGroup.lookAt(new THREE.Vector3(0, 0, 0));

      markerGroupRef.current.add(markerGroup);
    });

    // Clean up stale flight trail data for flights that no longer exist
    for (const trailId of Object.keys(flightTrailRef.current)) {
      if (!activeFlightIds.has(trailId)) {
        delete flightTrailRef.current[trailId];
      }
    }
  }, [events, latLngToVector3]);

  // Mouse/touch event handlers
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Helper to highlight/unhighlight country borders
    const highlightCountryBorders = (countryName, highlight) => {
      if (!borderGroupRef.current) return;
      borderGroupRef.current.children.forEach(group => {
        if (group.userData.countryName === countryName) {
          group.children.forEach(line => {
            if (line.material) {
              line.material.opacity = highlight ? 1.0 : 0.6;
              line.material.color.setHex(highlight ? 0x66ffaa : 0x00ff44);
              line.material.needsUpdate = true;
            }
          });
        }
      });
    };

    const handleMouseDown = (e) => {
      isDraggingRef.current = true;
      previousMouseRef.current = { x: e.clientX, y: e.clientY };
      mouseDownRef.current = { x: e.clientX, y: e.clientY };
    };

    let lastRaycastTime = 0;
    const RAYCAST_THROTTLE = 50; // ms between raycasts

    const handleMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (isDraggingRef.current) {
        const deltaX = e.clientX - previousMouseRef.current.x;
        const deltaY = e.clientY - previousMouseRef.current.y;
        targetRotationRef.current.y += deltaX * 0.005;
        targetRotationRef.current.x += deltaY * 0.005;
        targetRotationRef.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, targetRotationRef.current.x));
        previousMouseRef.current = { x: e.clientX, y: e.clientY };
      } else {
        const now = performance.now();
        if (now - lastRaycastTime < RAYCAST_THROTTLE) return;
        lastRaycastTime = now;

        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
        
        // First check markers
        const markerIntersects = raycasterRef.current.intersectObjects(markerGroupRef.current?.children || [], true);
        
        if (markerIntersects.length > 0) {
          let marker = markerIntersects[0].object;
          while (marker.parent && !marker.userData.eventId) marker = marker.parent;
          
          if (marker.userData.eventId && marker !== hoveredMarkerRef.current) {
            hoveredMarkerRef.current = marker;
            hoveredCountryRef.current = null;
            canvas.style.cursor = 'pointer';
            onMarkerHover?.(marker.userData.event, e.clientX, e.clientY);
            onCountryHover?.(null);
          }
        } else {
          // No marker hit - check countries
          if (hoveredMarkerRef.current) {
            hoveredMarkerRef.current = null;
            onMarkerHover?.(null);
          }
          
          // Check country meshes
          const countryIntersects = raycasterRef.current.intersectObjects(countryMeshesRef.current?.children || [], true);
          
          if (countryIntersects.length > 0) {
            const countryMesh = countryIntersects[0].object;
            if (countryMesh.userData.isCountry && countryMesh !== hoveredCountryRef.current) {
              // Unhighlight previous country
              if (hoveredCountryRef.current) {
                const prevName = hoveredCountryRef.current.userData.countryName;
                highlightCountryBorders(prevName, false);
                if (prevName === selectedCountryRef.current) {
                  hoveredCountryRef.current.material.opacity = 0.3;
                } else {
                  hoveredCountryRef.current.material.opacity = 0;
                }
              }
              // Highlight new country - fill the whole region
              hoveredCountryRef.current = countryMesh;
              const newName = countryMesh.userData.countryName;
              highlightCountryBorders(newName, true);
              
              // Highlight ALL mesh pieces that belong to this country (MultiPolygon countries)
              countryMeshesRef.current?.children.forEach(mesh => {
                if (mesh.userData.countryName === newName) {
                  if (newName === selectedCountryRef.current) {
                    mesh.material.opacity = 0.45;
                    mesh.material.color.setHex(0x44ffaa);
                  } else {
                    mesh.material.opacity = 0.25;
                    mesh.material.color.setHex(0x22ff88);
                  }
                }
              });
              
              canvas.style.cursor = 'pointer';
              onCountryHover?.(newName, e.clientX, e.clientY);
            }
          } else {
            // No country hit
            if (hoveredCountryRef.current) {
              const prevName = hoveredCountryRef.current.userData.countryName;
              highlightCountryBorders(prevName, false);
              // Unhighlight ALL mesh pieces
              countryMeshesRef.current?.children.forEach(mesh => {
                if (mesh.userData.countryName === prevName) {
                  if (prevName === selectedCountryRef.current) {
                    mesh.material.opacity = 0.3;
                    mesh.material.color.setHex(0x00ff41);
                  } else {
                    mesh.material.opacity = 0;
                    mesh.material.color.setHex(0x00ff44);
                  }
                }
              });
              hoveredCountryRef.current = null;
              onCountryHover?.(null);
            }
            canvas.style.cursor = 'grab';
          }
        }
      }
    };

    const handleMouseUp = () => { isDraggingRef.current = false; };

    const handleWheel = (e) => {
      e.preventDefault();
      targetZoomRef.current += e.deltaY * 0.001;
      targetZoomRef.current = Math.max(1.3, Math.min(6, targetZoomRef.current));
    };

    const handleClick = (e) => {
      if (Math.abs(mouseDownRef.current.x - e.clientX) > 5 || Math.abs(mouseDownRef.current.y - e.clientY) > 5) return;

      const mouse = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );

      raycasterRef.current.setFromCamera(mouse, cameraRef.current);
      
      // First check markers
      const markerIntersects = raycasterRef.current.intersectObjects(markerGroupRef.current?.children || [], true);

      if (markerIntersects.length > 0) {
        let marker = markerIntersects[0].object;
        while (marker.parent && !marker.userData.eventId) marker = marker.parent;
        if (marker.userData.eventId) {
          onMarkerClick?.(marker.userData.event);
          return;
        }
      }
      
      // Check country meshes
      const countryIntersects = raycasterRef.current.intersectObjects(countryMeshesRef.current?.children || [], true);
      if (countryIntersects.length > 0) {
        const countryMesh = countryIntersects[0].object;
        if (countryMesh.userData.isCountry) {
          onCountryClick?.(countryMesh.userData.countryName);
        }
      }
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        isDraggingRef.current = true;
        previousMouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length === 1 && isDraggingRef.current) {
        e.preventDefault();
        const deltaX = e.touches[0].clientX - previousMouseRef.current.x;
        const deltaY = e.touches[0].clientY - previousMouseRef.current.y;
        targetRotationRef.current.y += deltaX * 0.005;
        targetRotationRef.current.x += deltaY * 0.005;
        targetRotationRef.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, targetRotationRef.current.x));
        previousMouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseleave', handleMouseUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleMouseUp);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mouseleave', handleMouseUp);
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleMouseUp);
    };
  }, [onMarkerClick, onMarkerHover, onCountryHover, onCountryClick]);

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    zoomIn: () => { targetZoomRef.current = Math.max(1.3, targetZoomRef.current - 0.3); },
    zoomOut: () => { targetZoomRef.current = Math.min(6, targetZoomRef.current + 0.3); },
    resetView: () => {
      targetRotationRef.current = { x: 0, y: 0 };
      targetZoomRef.current = 2.5;
      autoRotateRef.current = true;
      // Clear tracking
      trackedFlightRef.current = null;
      satTrackingRef.current = false;
      satTrackTargetRef.current = null;
      flightTrailRef.current = {}; // Clear all trails
      if (trackingArcRef.current) {
        while (trackingArcRef.current.children.length > 0) {
          const child = trackingArcRef.current.children[0];
          child.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); });
          trackingArcRef.current.remove(child);
        }
      }
      if (trackingCrosshairRef.current) {
        while (trackingCrosshairRef.current.children.length > 0) {
          const child = trackingCrosshairRef.current.children[0];
          child.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); });
          trackingCrosshairRef.current.remove(child);
        }
      }
    },
    toggleAutoRotate: () => {
      autoRotateRef.current = !autoRotateRef.current;
      return autoRotateRef.current;
    },
    focusOnLocation: (lat, lng) => {
      const focus = computeFocusRotation(lat, lng);
      targetRotationRef.current.y = focus.y;
      targetRotationRef.current.x = focus.x;
      targetZoomRef.current = 1.8;
      autoRotateRef.current = false;
    },
    // Focus on an event using the marker's live position (accounts for flight movement)
    focusOnEvent: (eventId, fallbackLat, fallbackLng) => {
      const allMarkers = markerGroupRef.current?.children || [];
      const marker = allMarkers.find(m => m.userData.event?.id === eventId);
      let lat = fallbackLat;
      let lng = fallbackLng;
      if (marker) {
        lat = marker.userData.lat ?? marker.userData.event?.lat ?? fallbackLat;
        lng = marker.userData.lng ?? marker.userData.event?.lng ?? fallbackLng;
      }
      if (lat != null && lng != null) {
        const focus = computeFocusRotation(lat, lng);
        targetRotationRef.current.y = focus.y;
        targetRotationRef.current.x = focus.x;
        targetZoomRef.current = 1.8;
        autoRotateRef.current = false;
      }
    },
    trackFlight: (flightId) => {
      // Toggle tracking - if same flight, stop tracking
      if (trackedFlightRef.current === flightId) {
        trackedFlightRef.current = null;
        // Clear trail history
        delete flightTrailRef.current[flightId];
        if (trackingArcRef.current) {
          while (trackingArcRef.current.children.length > 0) {
            const child = trackingArcRef.current.children[0];
            child.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); });
            trackingArcRef.current.remove(child);
          }
        }
        return false;
      }
      trackedFlightRef.current = flightId;

      // Focus on the marker's current LIVE position (flights move!)
      const allMarkers = markerGroupRef.current?.children || [];
      const flightMarker = allMarkers.find(m => m.userData.event?.id === flightId);
      if (flightMarker) {
        const lat = flightMarker.userData.lat ?? flightMarker.userData.event?.lat;
        const lng = flightMarker.userData.lng ?? flightMarker.userData.event?.lng;
        if (lat != null && lng != null) {
          const focus = computeFocusRotation(lat, lng);
          targetRotationRef.current.y = focus.y;
          targetRotationRef.current.x = focus.x;
          targetZoomRef.current = 1.8;
          autoRotateRef.current = false;
        }
      }
      return true;
    },
    satTrack: (event) => {
      // Initiate satellite tracking - zoom in close + lock camera on target
      if (satTrackingRef.current && satTrackTargetRef.current === event.id) {
        // Toggle off
        satTrackingRef.current = false;
        satTrackTargetRef.current = null;
        autoRotateRef.current = true;
        targetZoomRef.current = 2.5;
        if (trackingCrosshairRef.current) {
          while (trackingCrosshairRef.current.children.length > 0) {
            const child = trackingCrosshairRef.current.children[0];
            child.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); });
            trackingCrosshairRef.current.remove(child);
          }
        }
        return false;
      }

      // Enable SAT tracking
      satTrackingRef.current = true;
      satTrackTargetRef.current = event.id;
      autoRotateRef.current = false;
      targetZoomRef.current = 1.5; // Zoom in close

      // Also enable flight path tracking for flights
      if (event.category === 'flight') {
        trackedFlightRef.current = event.id;
      }

      // Focus on target's LIVE position from the actual marker
      const allMarkers = markerGroupRef.current?.children || [];
      const targetMarker = allMarkers.find(m => m.userData.event?.id === event.id);
      let focusLat = event.lat;
      let focusLng = event.lng;
      if (targetMarker) {
        focusLat = targetMarker.userData.lat ?? targetMarker.userData.event?.lat ?? event.lat;
        focusLng = targetMarker.userData.lng ?? targetMarker.userData.event?.lng ?? event.lng;
      }

      const focus = computeFocusRotation(focusLat, focusLng);
      targetRotationRef.current.y = focus.y;
      targetRotationRef.current.x = focus.x;

      return true;
    }
  }), [computeFocusRotation]);

  // Update green effect
  useEffect(() => {
    if (atmosphereRef.current && atmosphereRef.current.material) {
      atmosphereRef.current.material.fragmentShader = greenEffectEnabled ? `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
          vec3 color = mix(vec3(0.0, 1.0, 0.5), vec3(0.0, 0.4, 0.2), intensity);
          gl_FragColor = vec4(color, intensity * 0.8);
        }
      ` : `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
          vec3 color = mix(vec3(0.3, 0.6, 1.0), vec3(0.1, 0.2, 0.6), intensity);
          gl_FragColor = vec4(color, intensity * 0.8);
        }
      `;
      atmosphereRef.current.material.needsUpdate = true;
    }

    if (globeRef.current && globeRef.current.material) {
      globeRef.current.material.emissive.setHex(greenEffectEnabled ? 0x001100 : 0x000018);
      globeRef.current.material.needsUpdate = true;
    }
  }, [greenEffectEnabled]);

  // Switch globe mode between tactical and satellite
  useEffect(() => {
    if (!globeRef.current || !globeRef.current.material) return;
    const mat = globeRef.current.material;
    const textures = loadedTexturesRef.current;

    if (globeMode === 'satellite') {
      // Satellite mode: use Blue Marble day texture, brighter, natural look
      if (textures.dayMap) {
        mat.map = textures.dayMap;
      }
      mat.color.setHex(0xffffff); // Full brightness
      mat.emissive.setHex(0x000000);
      mat.shininess = 25;
      mat.needsUpdate = true;

      // Make clouds more visible in satellite mode
      if (cloudsRef.current) {
        cloudsRef.current.material.opacity = 0.55;
      }

      // Atmosphere: realistic blue
      if (atmosphereRef.current && atmosphereRef.current.material) {
        atmosphereRef.current.material.fragmentShader = `
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
            vec3 color = mix(vec3(0.4, 0.7, 1.0), vec3(0.1, 0.3, 0.9), intensity);
            gl_FragColor = vec4(color, intensity * 0.7);
          }
        `;
        atmosphereRef.current.material.needsUpdate = true;
      }

      // Make borders dimmer in satellite mode so they don't clash
      if (borderGroupRef.current) {
        borderGroupRef.current.children.forEach(group => {
          group.children.forEach(line => {
            if (line.material) {
              line.material.opacity = 0.35;
              line.material.color.setHex(0xffffff);
              line.material.needsUpdate = true;
            }
          });
        });
      }
    } else {
      // Tactical mode: night texture, dim green
      if (textures.nightMap) {
        mat.map = textures.nightMap;
      }
      mat.color.setHex(0xaaaaaa);
      mat.emissive.setHex(greenEffectEnabled ? 0x001100 : 0x000018);
      mat.shininess = 5;
      mat.needsUpdate = true;

      if (cloudsRef.current) {
        cloudsRef.current.material.opacity = 0.4;
      }

      // Restore atmosphere based on greenEffect setting
      if (atmosphereRef.current && atmosphereRef.current.material) {
        atmosphereRef.current.material.fragmentShader = greenEffectEnabled ? `
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
            vec3 color = mix(vec3(0.0, 1.0, 0.5), vec3(0.0, 0.4, 0.2), intensity);
            gl_FragColor = vec4(color, intensity * 0.8);
          }
        ` : `
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
            vec3 color = mix(vec3(0.3, 0.6, 1.0), vec3(0.1, 0.2, 0.6), intensity);
            gl_FragColor = vec4(color, intensity * 0.8);
          }
        `;
        atmosphereRef.current.material.needsUpdate = true;
      }

      // Restore borders to green
      if (borderGroupRef.current) {
        borderGroupRef.current.children.forEach(group => {
          group.children.forEach(line => {
            if (line.material) {
              line.material.opacity = 0.75;
              line.material.color.setHex(0x00ff66);
              line.material.needsUpdate = true;
            }
          });
        });
      }
    }
  }, [globeMode, greenEffectEnabled]);

  return <canvas ref={canvasRef} className="globe-canvas" />;
});

Globe.displayName = 'Globe';

export default Globe;

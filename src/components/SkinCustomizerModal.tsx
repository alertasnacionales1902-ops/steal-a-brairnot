import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  AvatarCustomization,
  DEFAULT_AVATAR_CUSTOMIZATION,
  HeadAccessoryType,
  FaceAccessoryType,
  BackAccessoryType,
} from './RobloxCharacter';
import { soundManager } from './AudioEffects';

interface SkinCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCustomization: AvatarCustomization;
  onSave: (config: AvatarCustomization) => void;
  characterName?: string;
}

const SKIN_TONES = [
  { label: 'Amarillo Clásico', color: '#facc15' },
  { label: 'Piel Clara', color: '#fed7aa' },
  { label: 'Piel Media', color: '#f59e0b' },
  { label: 'Bronceado', color: '#b45309' },
  { label: 'Café Tostado', color: '#78350f' },
  { label: 'Chocolate Oscuro', color: '#451a03' },
  { label: 'Verde Alienígena', color: '#22c55e' },
  { label: 'Azul Eléctrico', color: '#38bdf8' },
  { label: 'Púrpura Neón', color: '#c084fc' },
  { label: 'Blanco Fantasma', color: '#f8fafc' },
  { label: 'Negro Carbón', color: '#18181b' },
  { label: 'Rojo Furia', color: '#ef4444' },
];

const TORSO_COLORS = [
  { label: 'Azul Clásico', color: '#2563eb' },
  { label: 'Rojo Carmesí', color: '#dc2626' },
  { label: 'Dorado Tycoon', color: '#eab308' },
  { label: 'Esmeralda Elegante', color: '#059669' },
  { label: 'Cian Neón', color: '#06b6d4' },
  { label: 'Negro Sigiloso', color: '#0f172a' },
  { label: 'Blanco Puro', color: '#ffffff' },
  { label: 'Naranja Fuego', color: '#f97316' },
  { label: 'Rosa Neón', color: '#ec4899' },
  { label: 'Verde Lima', color: '#84cc16' },
  { label: 'Azul Marino', color: '#1e3a8a' },
  { label: 'Púrpura Cyberpunk', color: '#8b5cf6' },
  { label: 'Gris Grafito', color: '#64748b' },
  { label: 'Marrón Cuero', color: '#78350f' },
  { label: 'Magenta Intenso', color: '#d946ef' },
  { label: 'Verde Bosque', color: '#166534' },
];

const LEGS_COLORS = [
  { label: 'Verde Clásico', color: '#16a34a' },
  { label: 'Vaquero Azul', color: '#1d4ed8' },
  { label: 'Negro Carbón', color: '#18181b' },
  { label: 'Pantalón Dorado', color: '#ca8a04' },
  { label: 'Jogger Rojo', color: '#b91c1c' },
  { label: 'Cian Futurista', color: '#0891b2' },
  { label: 'Púrpura Streetwear', color: '#7c3aed' },
  { label: 'Cargo Caqui', color: '#b45309' },
  { label: 'Blanco Nieve', color: '#e2e8f0' },
  { label: 'Gris Pizarra', color: '#334155' },
  { label: 'Cuero Marrón', color: '#78350f' },
  { label: 'Azul Royal', color: '#1e40af' },
  { label: 'Militar Oliva', color: '#4d7c0f' },
  { label: 'Lima Brillante', color: '#65a30d' },
  { label: 'Vino Tinto', color: '#831843' },
  { label: 'Oscuro Profundo', color: '#090d16' },
];

const HEAD_ACCESSORIES: { id: HeadAccessoryType; name: string; icon: string; desc: string }[] = [
  { id: 'none', name: 'Sin Gorro', icon: '🚫', desc: 'Cabeza al natural' },
  { id: 'crown', name: 'Corona Real', icon: '👑', desc: 'Oro macizo con rubíes' },
  { id: 'top_hat', name: 'Sombrero de Copa', icon: '🎩', desc: 'Elegancia aristocrática' },
  { id: 'headphones', name: 'Auriculares Gamer', icon: '🎧', desc: 'Con luces cian neón' },
  { id: 'cap', name: 'Gorra Urbana', icon: '🧢', desc: 'Visera hacia atrás' },
  { id: 'horns', name: 'Cuernos Demoníacos', icon: '😈', desc: 'Rojos afilados' },
  { id: 'halo', name: 'Halo Sagrado', icon: '😇', desc: 'Aura divina flotante' },
  { id: 'beanie', name: 'Gorro de Lana', icon: '🧶', desc: 'Verde tejido abrigado' },
  { id: 'viking_helmet', name: 'Casco Vikingo', icon: '🛡️', desc: 'Hierro con cuernos nórdicos' },
  { id: 'cat_ears', name: 'Orejas de Gato', icon: '🐱', desc: 'Orejas kawaii rosas y negras' },
  { id: 'ninja_headband', name: 'Cinta Ninja', icon: '🥷', desc: 'Placa de acero con lazo' },
  { id: 'astronaut_helmet', name: 'Casco Astronauta', icon: '🚀', desc: 'Visera dorada reflectante' },
];

const FACE_ACCESSORIES: { id: FaceAccessoryType; name: string; icon: string; desc: string }[] = [
  { id: 'none', name: 'Sin Accesorio', icon: '🚫', desc: 'Cara despejada' },
  { id: 'sunglasses', name: 'Gafas de Sol', icon: '🕶️', desc: 'Estilo clásico negro' },
  { id: 'pixel_shades', name: 'Gafas Pixel 8-Bit', icon: '😎', desc: 'Estilo Thug Life retro' },
  { id: 'nerd_glasses', name: 'Gafas Nerd', icon: '👓', desc: 'Montura negra gruesa' },
  { id: 'golden_monocle', name: 'Monóculo de Oro', icon: '🧐', desc: 'Con cadena dorada' },
  { id: 'ninja_mask', name: 'Máscara Ninja', icon: '😷', desc: 'Oculta tu identidad' },
  { id: 'bandit_bandana', name: 'Bandana Forajido', icon: '🧣', desc: 'Pañuelo rojo pirata' },
  { id: 'eyepatch', name: 'Parche Pirata', icon: '🏴‍☠️', desc: 'Parche negro de lobo de mar' },
  { id: 'vr_headset', name: 'Visor VR Cyber', icon: '🥽', desc: 'Realidad virtual futurista' },
];

const BACK_ACCESSORIES: { id: BackAccessoryType; name: string; icon: string; desc: string }[] = [
  { id: 'none', name: 'Sin Espalda', icon: '🚫', desc: 'Espalda libre' },
  { id: 'swords', name: 'Katanas Gemelas', icon: '⚔️', desc: 'Dos espadas samurái doradas' },
  { id: 'angel_wings', name: 'Alas de Ángel', icon: '🪽', desc: 'Plumas blancas divinas' },
  { id: 'demon_wings', name: 'Alas Demoníacas', icon: '🦇', desc: 'Alas de murciélago oscuras' },
  { id: 'money_bag', name: 'Saco de Dinero', icon: '💰', desc: 'Bolsa llena de monedas de oro' },
  { id: 'golden_shield', name: 'Escudo Sagrado', icon: '🛡️', desc: 'Protección con estrella de oro' },
  { id: 'jetpack', name: 'Jetpack Futurista', icon: '🚀', desc: 'Propulsores con fuego' },
  { id: 'cape', name: 'Capa de Superhéroe', icon: '🦸', desc: 'Capa roja ondeante' },
];

const OUTFIT_PRESETS: { name: string; icon: string; config: AvatarCustomization }[] = [
  {
    name: 'Noob Clásico',
    icon: '🟡',
    config: {
      skinTone: '#facc15',
      torsoColor: '#2563eb',
      legsColor: '#16a34a',
      headAccessory: 'none',
      faceAccessory: 'none',
      backAccessory: 'none',
    },
  },
  {
    name: 'Tycoon Millonario',
    icon: '👑',
    config: {
      skinTone: '#fed7aa',
      torsoColor: '#eab308',
      legsColor: '#18181b',
      headAccessory: 'crown',
      faceAccessory: 'golden_monocle',
      backAccessory: 'money_bag',
    },
  },
  {
    name: 'Ninja Sombra',
    icon: '🥷',
    config: {
      skinTone: '#f59e0b',
      torsoColor: '#0f172a',
      legsColor: '#18181b',
      headAccessory: 'ninja_headband',
      faceAccessory: 'ninja_mask',
      backAccessory: 'swords',
    },
  },
  {
    name: 'Ángel Divino',
    icon: '😇',
    config: {
      skinTone: '#fed7aa',
      torsoColor: '#ffffff',
      legsColor: '#e2e8f0',
      headAccessory: 'halo',
      faceAccessory: 'none',
      backAccessory: 'angel_wings',
    },
  },
  {
    name: 'Rey Vikingo',
    icon: '🛡️',
    config: {
      skinTone: '#fed7aa',
      torsoColor: '#dc2626',
      legsColor: '#78350f',
      headAccessory: 'viking_helmet',
      faceAccessory: 'bandit_bandana',
      backAccessory: 'golden_shield',
    },
  },
  {
    name: 'Gamer Cyberpunk',
    icon: '🥽',
    config: {
      skinTone: '#38bdf8',
      torsoColor: '#06b6d4',
      legsColor: '#0f172a',
      headAccessory: 'headphones',
      faceAccessory: 'vr_headset',
      backAccessory: 'jetpack',
    },
  },
  {
    name: 'Demonio del Caos',
    icon: '😈',
    config: {
      skinTone: '#ef4444',
      torsoColor: '#18181b',
      legsColor: '#b91c1c',
      headAccessory: 'horns',
      faceAccessory: 'pixel_shades',
      backAccessory: 'demon_wings',
    },
  },
  {
    name: 'Neko Kawaii',
    icon: '🐱',
    config: {
      skinTone: '#fed7aa',
      torsoColor: '#ec4899',
      legsColor: '#ffffff',
      headAccessory: 'cat_ears',
      faceAccessory: 'nerd_glasses',
      backAccessory: 'angel_wings',
    },
  },
];

type CustomizerTab = 'skin' | 'torso' | 'legs' | 'head' | 'face' | 'back' | 'presets';

export const SkinCustomizerModal: React.FC<SkinCustomizerModalProps> = ({
  isOpen,
  onClose,
  currentCustomization,
  onSave,
  characterName = 'Jugador',
}) => {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('skin');
  const [config, setConfig] = useState<AvatarCustomization>(
    currentCustomization || DEFAULT_AVATAR_CUSTOMIZATION
  );

  const previewMountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const characterGroupRef = useRef<THREE.Group | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Mesh & Material references for quick live updates in 3D preview
  const headMeshRef = useRef<THREE.Mesh | null>(null);
  const headMatRef = useRef<THREE.MeshLambertMaterial | null>(null);
  const torsoMeshRef = useRef<THREE.Mesh | null>(null);
  const armLMeshRef = useRef<THREE.Mesh | null>(null);
  const armRMeshRef = useRef<THREE.Mesh | null>(null);
  const legLMeshRef = useRef<THREE.Mesh | null>(null);
  const legRMeshRef = useRef<THREE.Mesh | null>(null);

  const headAccGroupRef = useRef<THREE.Group | null>(null);
  const faceAccGroupRef = useRef<THREE.Group | null>(null);
  const backAccGroupRef = useRef<THREE.Group | null>(null);

  // Interactive mouse drag to rotate 3D preview
  const isDraggingRef = useRef<boolean>(false);
  const prevMouseXRef = useRef<number>(0);
  const rotYRef = useRef<number>(0);

  // Sync internal config when modal opens
  useEffect(() => {
    if (isOpen) {
      setConfig(currentCustomization || DEFAULT_AVATAR_CUSTOMIZATION);
      soundManager.playEmoteOpen();
    }
  }, [isOpen, currentCustomization]);

  // Build the 3D Preview Canvas
  useEffect(() => {
    if (!isOpen || !previewMountRef.current) return;

    const mount = previewMountRef.current;
    const width = mount.clientWidth || 320;
    const height = mount.clientHeight || 380;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 6.2);
    camera.lookAt(0, 1.5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    rendererRef.current = renderer;

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4, 8, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    fillLight.position.set(-5, 4, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfacc15, 1.5);
    rimLight.position.set(0, 5, -6);
    scene.add(rimLight);

    // Glowing Circular Platform
    const pedestalGeo = new THREE.CylinderGeometry(1.6, 1.75, 0.25, 32);
    const pedestalMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.12;
    scene.add(pedestal);

    const ringGeo = new THREE.RingGeometry(1.4, 1.6, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.01;
    scene.add(ring);

    // Character Model
    const charGroup = new THREE.Group();
    characterGroupRef.current = charGroup;
    scene.add(charGroup);

    // Materials
    const headMat = new THREE.MeshLambertMaterial({ color: config.skinTone });
    headMatRef.current = headMat;
    const armMat = new THREE.MeshLambertMaterial({ color: config.skinTone });
    const torsoMat = new THREE.MeshLambertMaterial({ color: config.torsoColor });
    const legMat = new THREE.MeshLambertMaterial({ color: config.legsColor });

    // Animated Face Canvas for preview
    const faceCanvas = document.createElement('canvas');
    faceCanvas.width = 128;
    faceCanvas.height = 128;
    const faceCtx = faceCanvas.getContext('2d')!;
    faceCtx.fillStyle = config.skinTone;
    faceCtx.fillRect(0, 0, 128, 128);
    // Draw classic Roblox smile
    faceCtx.fillStyle = '#18181b';
    // Eyes
    faceCtx.fillRect(32, 42, 14, 22);
    faceCtx.fillRect(82, 42, 14, 22);
    // Smile curve
    faceCtx.lineWidth = 6;
    faceCtx.beginPath();
    faceCtx.arc(64, 76, 26, 0.2 * Math.PI, 0.8 * Math.PI);
    faceCtx.stroke();
    const faceTexture = new THREE.CanvasTexture(faceCanvas);
    const headFaceMat = new THREE.MeshLambertMaterial({ map: faceTexture });

    // Head
    const headGeo = new THREE.BoxGeometry(1.3, 1.3, 1.3);
    const headMesh = new THREE.Mesh(headGeo, [
      headMat,
      headMat,
      headMat,
      headMat,
      headFaceMat,
      headMat,
    ]);
    headMesh.position.y = 2.65;
    charGroup.add(headMesh);
    headMeshRef.current = headMesh;

    // Head Accessory Group
    const headAccGroup = new THREE.Group();
    headMesh.add(headAccGroup);
    headAccGroupRef.current = headAccGroup;

    // Face Accessory Group
    const faceAccGroup = new THREE.Group();
    headMesh.add(faceAccGroup);
    faceAccGroupRef.current = faceAccGroup;

    // Torso
    const torsoGeo = new THREE.BoxGeometry(2.0, 2.0, 1.0);
    const torsoMesh = new THREE.Mesh(torsoGeo, torsoMat);
    torsoMesh.position.y = 1.0;
    charGroup.add(torsoMesh);
    torsoMeshRef.current = torsoMesh;

    // Back Accessory Group
    const backAccGroup = new THREE.Group();
    torsoMesh.add(backAccGroup);
    backAccGroupRef.current = backAccGroup;

    // Left Arm
    const armGeo = new THREE.BoxGeometry(1.0, 2.0, 1.0);
    const armL = new THREE.Mesh(armGeo, armMat);
    armL.position.set(-1.5, 1.0, 0);
    charGroup.add(armL);
    armLMeshRef.current = armL;

    // Right Arm
    const armR = new THREE.Mesh(armGeo, armMat);
    armR.position.set(1.5, 1.0, 0);
    charGroup.add(armR);
    armRMeshRef.current = armR;

    // Left Leg
    const legGeo = new THREE.BoxGeometry(1.0, 2.0, 1.0);
    const legL = new THREE.Mesh(legGeo, legMat);
    legL.position.set(-0.5, -1.0, 0);
    charGroup.add(legL);
    legLMeshRef.current = legL;

    // Right Leg
    const legR = new THREE.Mesh(legGeo, legMat);
    legR.position.set(0.5, -1.0, 0);
    charGroup.add(legR);
    legRMeshRef.current = legR;

    // Position entire character so feet rest on pedestal
    charGroup.position.y = 1.0;

    // Build accessories
    rebuildAccessories(config);

    // Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Idle subtle breathing and slight bob
      if (charGroup) {
        if (!isDraggingRef.current) {
          rotYRef.current += delta * 0.45; // Gentle auto-spin
        }
        charGroup.rotation.y = rotYRef.current;
        charGroup.position.y = 1.0 + Math.sin(elapsed * 2.2) * 0.04;

        if (armL && armR) {
          armL.rotation.x = Math.sin(elapsed * 2.2) * 0.08;
          armR.rotation.x = -Math.sin(elapsed * 2.2) * 0.08;
        }
      }

      renderer.render(scene, camera);
      animFrameIdRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Mouse drag handlers for rotating preview
    const onMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      prevMouseXRef.current = e.clientX;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - prevMouseXRef.current;
      prevMouseXRef.current = e.clientX;
      rotYRef.current += deltaX * 0.015;
    };
    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    // Touch handlers for mobile
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        isDraggingRef.current = true;
        prevMouseXRef.current = e.touches[0].clientX;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDraggingRef.current || e.touches.length === 0) return;
      const deltaX = e.touches[0].clientX - prevMouseXRef.current;
      prevMouseXRef.current = e.touches[0].clientX;
      rotYRef.current += deltaX * 0.015;
    };
    const onTouchEnd = () => {
      isDraggingRef.current = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    domEl.addEventListener('touchstart', onTouchStart);
    window.addEventListener('touchmove', onTouchMove);
    window.addEventListener('touchend', onTouchEnd);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      domEl.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      domEl.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      renderer.dispose();
      mount.innerHTML = '';
    };
  }, [isOpen]);

  // Rebuild 3D accessory meshes whenever config changes
  const rebuildAccessories = (c: AvatarCustomization) => {
    // 1. Update colors
    if (headMatRef.current) headMatRef.current.color.set(c.skinTone);
    if (armLMeshRef.current) (armLMeshRef.current.material as THREE.MeshLambertMaterial).color.set(c.skinTone);
    if (armRMeshRef.current) (armRMeshRef.current.material as THREE.MeshLambertMaterial).color.set(c.skinTone);
    if (torsoMeshRef.current) (torsoMeshRef.current.material as THREE.MeshLambertMaterial).color.set(c.torsoColor);
    if (legLMeshRef.current) (legLMeshRef.current.material as THREE.MeshLambertMaterial).color.set(c.legsColor);
    if (legRMeshRef.current) (legRMeshRef.current.material as THREE.MeshLambertMaterial).color.set(c.legsColor);

    // 2. Head Accessory
    if (headAccGroupRef.current) {
      headAccGroupRef.current.clear();
      const hObj = createHeadMesh(c.headAccessory);
      if (hObj) headAccGroupRef.current.add(hObj);
    }

    // 3. Face Accessory
    if (faceAccGroupRef.current) {
      faceAccGroupRef.current.clear();
      const fObj = createFaceMesh(c.faceAccessory);
      if (fObj) faceAccGroupRef.current.add(fObj);
    }

    // 4. Back Accessory
    if (backAccGroupRef.current) {
      backAccGroupRef.current.clear();
      const bObj = createBackMesh(c.backAccessory);
      if (bObj) backAccGroupRef.current.add(bObj);
    }
  };

  // Helper mesh creators for preview matching RobloxCharacter
  const createHeadMesh = (type: HeadAccessoryType): THREE.Object3D | null => {
    if (type === 'none') return null;
    const group = new THREE.Group();

    if (type === 'top_hat') {
      const blackMat = new THREE.MeshLambertMaterial({ color: 0x18181b });
      const ribbonMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 24), blackMat);
      brim.position.y = 0.68;
      group.add(brim);
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.18, 24), ribbonMat);
      ribbon.position.y = 0.81;
      group.add(ribbon);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.72, 1.1, 24), blackMat);
      crown.position.y = 1.42;
      group.add(crown);
    } else if (type === 'headphones') {
      const frameMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
      const cyanMat = new THREE.MeshLambertMaterial({ color: 0x06b6d4 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 8, 24, Math.PI), frameMat);
      band.rotation.z = Math.PI;
      band.position.y = 0.52;
      group.add(band);
      [-0.72, 0.72].forEach((xSide) => {
        const earcup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 16), frameMat);
        earcup.rotation.z = Math.PI / 2;
        earcup.position.set(xSide, 0.02, 0);
        group.add(earcup);
        const neonRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.2, 16), cyanMat);
        neonRing.rotation.z = Math.PI / 2;
        neonRing.position.set(xSide > 0 ? xSide + 0.02 : xSide - 0.02, 0.02, 0);
        group.add(neonRing);
      });
    } else if (type === 'cap') {
      const capMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });
      const brimMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
      const dome = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 1.42), capMat);
      dome.position.y = 0.81;
      group.add(dome);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.65), brimMat);
      brim.position.set(0, 0.7, -0.92);
      group.add(brim);
    } else if (type === 'horns') {
      const hornMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
      [-0.42, 0.42].forEach((xSide) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 8), hornMat);
        horn.position.set(xSide, 0.95, 0.28);
        horn.rotation.set(0.35, 0, xSide > 0 ? -0.4 : 0.4);
        group.add(horn);
      });
    } else if (type === 'crown') {
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const rubyMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.24, 24), goldMat);
      base.position.y = 0.77;
      group.add(base);
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 4), goldMat);
        spike.position.set(Math.cos(angle) * 0.68, 1.05, Math.sin(angle) * 0.68);
        group.add(spike);
        const gem = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), rubyMat);
        gem.position.set(Math.cos(angle) * 0.72, 0.93, Math.sin(angle) * 0.72);
        group.add(gem);
      }
    } else if (type === 'halo') {
      const haloMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.065, 8, 24), haloMat);
      haloRing.rotation.x = Math.PI / 2;
      haloRing.position.y = 1.23;
      group.add(haloRing);
    } else if (type === 'beanie') {
      const beanieMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.28, 1.44), beanieMat);
      cuff.position.y = 0.73;
      group.add(cuff);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.35, 1.36), beanieMat);
      top.position.y = 1.03;
      group.add(top);
    } else if (type === 'viking_helmet') {
      const ironMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
      const hornMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.42, 20), ironMat);
      dome.position.y = 0.81;
      group.add(dome);
      [-0.72, 0.72].forEach((xSide) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.82, 8), hornMat);
        horn.position.set(xSide, 1.1, 0);
        horn.rotation.z = xSide > 0 ? -0.7 : 0.7;
        horn.rotation.x = -0.2;
        group.add(horn);
      });
    } else if (type === 'cat_ears') {
      const outerMat = new THREE.MeshLambertMaterial({ color: 0x18181b });
      const innerMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 });
      [-0.45, 0.45].forEach((xSide) => {
        const outer = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 4), outerMat);
        outer.position.set(xSide, 0.89, 0.08);
        outer.rotation.set(0.15, 0, xSide > 0 ? -0.35 : 0.35);
        group.add(outer);
        const inner = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 4), innerMat);
        inner.position.set(xSide, 0.87, 0.16);
        inner.rotation.set(0.15, 0, xSide > 0 ? -0.35 : 0.35);
        group.add(inner);
      });
    } else if (type === 'ninja_headband') {
      const bandMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
      const plateMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 });
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.2, 1.42), bandMat);
      band.position.y = 0.47;
      group.add(band);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.06), plateMat);
      plate.position.set(0, 0.47, 0.7);
      group.add(plate);
    } else if (type === 'astronaut_helmet') {
      const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
      const goldGlass = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 16), whiteMat);
      dome.position.y = 0.05;
      group.add(dome);
      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.58, 16, 16), goldGlass);
      visor.scale.set(1.1, 0.7, 0.65);
      visor.position.set(0, 0.06, 0.42);
      group.add(visor);
    }
    return group;
  };

  const createFaceMesh = (type: FaceAccessoryType): THREE.Object3D | null => {
    if (type === 'none') return null;
    const group = new THREE.Group();

    if (type === 'sunglasses') {
      const blackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.28, 0.06), blackMat);
      frame.position.set(0, 0.06, 0.69);
      group.add(frame);
    } else if (type === 'pixel_shades') {
      const blackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 0.06), blackMat);
      bar.position.set(0, 0.14, 0.69);
      group.add(bar);
      [-0.34, 0.34].forEach((xSide) => {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.06), blackMat);
        lens.position.set(xSide, 0.02, 0.69);
        group.add(lens);
        const glint = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.07), whiteMat);
        glint.position.set(xSide - 0.08, 0.08, 0.695);
        group.add(glint);
      });
    } else if (type === 'nerd_glasses') {
      const frameMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      [-0.32, 0.32].forEach((xLens) => {
        const rim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.06), frameMat);
        rim.position.set(xLens, 0.06, 0.69);
        group.add(rim);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.06), frameMat);
      bridge.position.set(0, 0.08, 0.69);
      group.add(bridge);
    } else if (type === 'golden_monocle') {
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const glassMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.6 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 16), goldMat);
      ring.position.set(0.32, 0.08, 0.69);
      group.add(ring);
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), glassMat);
      glass.position.set(0.32, 0.08, 0.69);
      group.add(glass);
    } else if (type === 'ninja_mask') {
      const maskMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
      const mask = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.58, 0.28), maskMat);
      mask.position.set(0, -0.36, 0.71);
      group.add(mask);
    } else if (type === 'bandit_bandana') {
      const redMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
      const bandana = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.55, 4), redMat);
      bandana.rotation.y = Math.PI / 4;
      bandana.position.set(0, -0.32, 0.75);
      group.add(bandana);
    } else if (type === 'eyepatch') {
      const patchMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.06), patchMat);
      patch.position.set(-0.32, 0.06, 0.69);
      group.add(patch);
    } else if (type === 'vr_headset') {
      const bodyMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
      const visorMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
      const headset = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.44, 0.35), bodyMat);
      headset.position.set(0, 0.06, 0.83);
      group.add(headset);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.22, 0.05), visorMat);
      screen.position.set(0, 0.06, 1.01);
      group.add(screen);
    }
    return group;
  };

  const createBackMesh = (type: BackAccessoryType): THREE.Object3D | null => {
    if (type === 'none') return null;
    const group = new THREE.Group();
    group.position.set(0, 0.25, -0.58);

    if (type === 'swords') {
      const scabbardMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
      const guardMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const handleMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
      const createKatana = (rotZ: number) => {
        const k = new THREE.Group();
        k.rotation.z = rotZ;
        const scabbard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 3.2, 8), scabbardMat);
        scabbard.position.y = -0.4;
        k.add(scabbard);
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.34), guardMat);
        guard.position.y = 1.2;
        k.add(guard);
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.95, 8), handleMat);
        handle.position.y = 1.7;
        k.add(handle);
        return k;
      };
      group.add(createKatana(0.65));
      group.add(createKatana(-0.65));
    } else if (type === 'angel_wings') {
      const featherMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      [-1, 1].forEach((dir) => {
        const wing = new THREE.Group();
        wing.position.set(dir * 0.45, 0.3, -0.05);
        wing.rotation.y = dir * 0.25;
        wing.rotation.z = dir * 0.35;
        for (let i = 0; i < 4; i++) {
          const feather = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.4 - i * 0.2, 0.06), featherMat);
          feather.position.set(dir * (0.35 + i * 0.28), 0.2 - i * 0.22, -i * 0.06);
          wing.add(feather);
        }
        group.add(wing);
      });
    } else if (type === 'demon_wings') {
      const wingMat = new THREE.MeshLambertMaterial({ color: 0x18181b, side: THREE.DoubleSide });
      const redMat = new THREE.MeshLambertMaterial({ color: 0x991b1b, side: THREE.DoubleSide });
      [-1, 1].forEach((dir) => {
        const wing = new THREE.Group();
        wing.position.set(dir * 0.4, 0.25, 0);
        wing.rotation.y = dir * 0.3;
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.12), wingMat);
        strut.position.set(dir * 0.7, 0.4, 0);
        strut.rotation.z = dir * -0.55;
        wing.add(strut);
        const membrane = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.4, 3), redMat);
        membrane.scale.set(1.4, 1, 0.05);
        membrane.position.set(dir * 0.9, 0.2, -0.05);
        membrane.rotation.z = dir * 0.4;
        wing.add(membrane);
        group.add(wing);
      });
    } else if (type === 'money_bag') {
      const burlapMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 12), burlapMat);
      sack.scale.set(1.1, 1.25, 0.9);
      sack.position.set(0, -0.35, -0.22);
      group.add(sack);
      [-0.14, 0.14].forEach((xSide) => {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 10), goldMat);
        coin.rotation.x = 0.5;
        coin.position.set(xSide, 0.5, -0.2);
        group.add(coin);
      });
    } else if (type === 'golden_shield') {
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const blueMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 24), goldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, -0.2, -0.08);
      group.add(rim);
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.16, 24), blueMat);
      boss.rotation.x = Math.PI / 2;
      boss.position.set(0, -0.2, -0.1);
      group.add(boss);
    } else if (type === 'cape') {
      const capeMat = new THREE.MeshLambertMaterial({ color: 0xb91c1c, side: THREE.DoubleSide });
      const capeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.9, 0.08), capeMat);
      capeMesh.position.set(0, -0.85, -0.08);
      capeMesh.rotation.x = -0.08;
      group.add(capeMesh);
    } else if (type === 'jetpack') {
      const metalMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
      const tankMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
      [-0.45, 0.45].forEach((xTank) => {
        const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.8, 16), tankMat);
        cylinder.position.set(xTank, 0, 0);
        group.add(cylinder);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), metalMat);
        cap.position.set(xTank, 0.9, 0);
        group.add(cap);
      });
    }
    return group;
  };

  const updateConfig = (newPartial: Partial<AvatarCustomization>) => {
    const updated = { ...config, ...newPartial };
    setConfig(updated);
    rebuildAccessories(updated);
    soundManager.playClick();
  };

  const handleRandomize = () => {
    const randomSkin = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)].color;
    const randomTorso = TORSO_COLORS[Math.floor(Math.random() * TORSO_COLORS.length)].color;
    const randomLegs = LEGS_COLORS[Math.floor(Math.random() * LEGS_COLORS.length)].color;
    const randomHead = HEAD_ACCESSORIES[Math.floor(Math.random() * HEAD_ACCESSORIES.length)].id;
    const randomFace = FACE_ACCESSORIES[Math.floor(Math.random() * FACE_ACCESSORIES.length)].id;
    const randomBack = BACK_ACCESSORIES[Math.floor(Math.random() * BACK_ACCESSORIES.length)].id;

    const randomized: AvatarCustomization = {
      skinTone: randomSkin,
      torsoColor: randomTorso,
      legsColor: randomLegs,
      headAccessory: randomHead,
      faceAccessory: randomFace,
      backAccessory: randomBack,
    };
    setConfig(randomized);
    rebuildAccessories(randomized);
    soundManager.playEmoteSelect();
  };

  const handleApplyPreset = (preset: AvatarCustomization) => {
    setConfig(preset);
    rebuildAccessories(preset);
    soundManager.playCoin();
  };

  const handleSave = () => {
    onSave(config);
    soundManager.playCelebration();
    onClose();
  };

  const handleReset = () => {
    setConfig(DEFAULT_AVATAR_CUSTOMIZATION);
    rebuildAccessories(DEFAULT_AVATAR_CUSTOMIZATION);
    soundManager.playClick();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-slate-900/95 border-2 border-cyan-500/60 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.35)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950 border-b border-cyan-500/30">
          <div className="flex items-center gap-3">
            <span className="text-3xl animate-bounce">👕</span>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-white tracking-wider uppercase drop-shadow-[0_2px_8px_rgba(6,182,212,0.6)]">
                Personalizador de Skin
              </h2>
              <p className="text-xs text-cyan-300 font-semibold flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Jugador: <span className="text-yellow-300 font-bold">{characterName}</span> • Presiona <kbd className="px-1.5 py-0.5 text-[10px] bg-slate-800 border border-cyan-500/50 rounded font-mono text-cyan-200">[L]</kbd> para abrir/cerrar
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="w-10 h-10 rounded-full bg-slate-800/80 hover:bg-rose-600 border border-slate-700 hover:border-rose-400 text-slate-300 hover:text-white flex items-center justify-center font-bold text-xl transition-all shadow-md active:scale-95 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Content Layout: Left 3D Viewport, Right Customization Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden">
          {/* Left Column: 3D Character Preview Canvas */}
          <div className="md:col-span-5 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex flex-col items-center justify-between p-4 border-b md:border-b-0 md:border-r border-cyan-500/20 relative">
            <div className="absolute top-3 left-4 text-[11px] font-bold text-cyan-400/80 bg-slate-950/70 px-2.5 py-1 rounded-full border border-cyan-500/30 pointer-events-none flex items-center gap-1.5">
              <span>🔄</span> Arrastra para rotar 360°
            </div>

            {/* 3D Canvas Container */}
            <div
              ref={previewMountRef}
              className="w-full h-64 md:h-80 flex items-center justify-center cursor-grab active:cursor-grabbing"
              title="Haz clic y arrastra para girar el personaje"
            />

            {/* Preview Quick Action Buttons */}
            <div className="flex items-center gap-2 w-full mt-2">
              <button
                onClick={handleRandomize}
                className="flex-1 py-2 px-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black uppercase tracking-wider rounded-xl border border-purple-400/40 shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>🎲</span> Aleatorio
              </button>
              <button
                onClick={() => {
                  rotYRef.current += Math.PI / 2;
                  soundManager.playSlide();
                }}
                className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-black rounded-xl border border-cyan-500/30 active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer"
                title="Girar 90 grados"
              >
                <span>↺</span> Girar
              </button>
            </div>
          </div>

          {/* Right Column: Customization Controls */}
          <div className="md:col-span-7 flex flex-col bg-slate-900/60 overflow-hidden">
            {/* Category Tab Buttons */}
            <div className="flex border-b border-cyan-500/20 bg-slate-950/60 overflow-x-auto p-1.5 gap-1 scrollbar-thin">
              {[
                { id: 'skin', label: 'Tono Piel', icon: '🎨' },
                { id: 'torso', label: 'Camisa', icon: '👕' },
                { id: 'legs', label: 'Pantalón', icon: '👖' },
                { id: 'head', label: 'Gorros', icon: '👑' },
                { id: 'face', label: 'Cara/Gafas', icon: '🕶️' },
                { id: 'back', label: 'Espalda', icon: '⚔️' },
                { id: 'presets', label: 'Outfits', icon: '✨' },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as CustomizerTab);
                      soundManager.playClick();
                    }}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.5)] scale-102'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Panels */}
            <div className="flex-1 p-5 overflow-y-auto max-h-[50vh] md:max-h-[56vh] space-y-4">
              {/* Tab 1: Skin Tone */}
              {activeTab === 'skin' && (
                <div>
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">
                    Elige el tono de piel de tu avatar:
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {SKIN_TONES.map((item) => {
                      const isSelected = config.skinTone === item.color;
                      return (
                        <button
                          key={item.color}
                          onClick={() => updateConfig({ skinTone: item.color })}
                          className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-cyan-950/80 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)] ring-2 ring-cyan-400'
                              : 'bg-slate-950/50 border-slate-700/60 hover:bg-slate-800/80 hover:border-slate-500'
                          }`}
                        >
                          <span
                            className="w-7 h-7 rounded-lg border border-white/20 shadow-inner shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-xs font-bold text-slate-200 truncate">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 2: Torso / Shirt */}
              {activeTab === 'torso' && (
                <div>
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">
                    Color de la Ropa Superior / Torso:
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {TORSO_COLORS.map((item) => {
                      const isSelected = config.torsoColor === item.color;
                      return (
                        <button
                          key={item.color}
                          onClick={() => updateConfig({ torsoColor: item.color })}
                          className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-cyan-950/80 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)] ring-2 ring-cyan-400'
                              : 'bg-slate-950/50 border-slate-700/60 hover:bg-slate-800/80 hover:border-slate-500'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded-md border border-white/20 shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-[11px] font-bold text-slate-200 truncate">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 3: Legs / Pants */}
              {activeTab === 'legs' && (
                <div>
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">
                    Color del Pantalón / Piernas:
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {LEGS_COLORS.map((item) => {
                      const isSelected = config.legsColor === item.color;
                      return (
                        <button
                          key={item.color}
                          onClick={() => updateConfig({ legsColor: item.color })}
                          className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-cyan-950/80 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)] ring-2 ring-cyan-400'
                              : 'bg-slate-950/50 border-slate-700/60 hover:bg-slate-800/80 hover:border-slate-500'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded-md border border-white/20 shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-[11px] font-bold text-slate-200 truncate">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 4: Head Accessories */}
              {activeTab === 'head' && (
                <div>
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">
                    Accesorios para la Cabeza y Gorros:
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {HEAD_ACCESSORIES.map((item) => {
                      const isSelected = config.headAccessory === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => updateConfig({ headAccessory: item.id })}
                          className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-gradient-to-r from-cyan-950 to-slate-900 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)] ring-2 ring-cyan-400'
                              : 'bg-slate-950/60 border-slate-800 hover:bg-slate-800/80 hover:border-cyan-500/50'
                          }`}
                        >
                          <span className="text-2xl p-2 bg-slate-900 rounded-xl border border-white/10 shrink-0">
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-black text-white">{item.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 5: Face Accessories */}
              {activeTab === 'face' && (
                <div>
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">
                    Accesorios de Cara, Gafas y Máscaras:
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {FACE_ACCESSORIES.map((item) => {
                      const isSelected = config.faceAccessory === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => updateConfig({ faceAccessory: item.id })}
                          className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-gradient-to-r from-cyan-950 to-slate-900 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)] ring-2 ring-cyan-400'
                              : 'bg-slate-950/60 border-slate-800 hover:bg-slate-800/80 hover:border-cyan-500/50'
                          }`}
                        >
                          <span className="text-2xl p-2 bg-slate-900 rounded-xl border border-white/10 shrink-0">
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-black text-white">{item.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 6: Back Accessories */}
              {activeTab === 'back' && (
                <div>
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">
                    Accesorios de Espalda, Alas y Armas:
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {BACK_ACCESSORIES.map((item) => {
                      const isSelected = config.backAccessory === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => updateConfig({ backAccessory: item.id })}
                          className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-gradient-to-r from-cyan-950 to-slate-900 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)] ring-2 ring-cyan-400'
                              : 'bg-slate-950/60 border-slate-800 hover:bg-slate-800/80 hover:border-cyan-500/50'
                          }`}
                        >
                          <span className="text-2xl p-2 bg-slate-900 rounded-xl border border-white/10 shrink-0">
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-black text-white">{item.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 7: Complete Outfits / Presets */}
              {activeTab === 'presets' && (
                <div>
                  <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">
                    Estilos Rápidos Completos:
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {OUTFIT_PRESETS.map((preset) => {
                      return (
                        <button
                          key={preset.name}
                          onClick={() => handleApplyPreset(preset.config)}
                          className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-950 to-slate-900 hover:from-cyan-950/60 hover:to-indigo-950/60 border border-slate-800 hover:border-cyan-400 rounded-2xl text-left transition-all shadow-md active:scale-98 cursor-pointer"
                        >
                          <span className="text-3xl p-2 bg-slate-900 rounded-xl border border-white/10">
                            {preset.icon}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-black text-white">{preset.name}</p>
                            <div className="flex items-center gap-1 mt-1">
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white/20"
                                style={{ backgroundColor: preset.config.torsoColor }}
                                title="Torso"
                              />
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white/20"
                                style={{ backgroundColor: preset.config.legsColor }}
                                title="Piernas"
                              />
                              <span className="text-[10px] text-cyan-300 font-semibold ml-1">
                                Equipar Set
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 bg-slate-950 border-t border-cyan-500/30">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl border border-slate-700 hover:text-white transition-all cursor-pointer"
            >
              Restablecer
            </button>
            <button
              onClick={() => {
                soundManager.playClick();
                onClose();
              }}
              className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl border border-slate-700 hover:text-white transition-all cursor-pointer"
            >
              Cancelar
            </button>
          </div>

          <button
            onClick={handleSave}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-sm uppercase tracking-wider rounded-2xl shadow-[0_0_25px_rgba(16,185,129,0.5)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>💾</span>
            <span>Guardar y Equipar Skin</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef, useCallback } from 'react';

// ============================================
// モックデータ層 - 後からPDF処理に差し替え可能
// ============================================
const MOCK_PAPERS = [
  {
    id: 'p1',
    title: 'Attention Is All You Need',
    authors: ['Vaswani, A.', 'Shazeer, N.', 'Parmar, N.'],
    year: 2017,
    journal: 'NeurIPS',
    doi: '10.48550/arXiv.1706.03762',
    abstract: 'The dominant sequence transduction models are based on complex recurrent or convolutional neural networks that include an encoder and a decoder. The best performing models also connect the encoder and decoder through an attention mechanism.',
    category: ['機械学習', 'NLP', 'Transformer'],
    tags: ['重要', '実装済み'],
    coverColor: '#1a1a2e',
    embedding: [0.8, 0.2, 0.9, 0.1],
    dateAdded: '2024-01-15',
    notes: 'Self-attentionの基礎論文。式(1)-(3)が重要。',
    isRead: true, // 既読フラグ
  },
  {
    id: 'p2',
    title: 'BERT: Pre-training of Deep Bidirectional Transformers',
    authors: ['Devlin, J.', 'Chang, M.', 'Lee, K.'],
    year: 2018,
    journal: 'NAACL',
    doi: '10.18653/v1/N19-1423',
    abstract: 'We introduce a new language representation model called BERT, which stands for Bidirectional Encoder Representations from Transformers.',
    category: ['機械学習', 'NLP', 'Transformer'],
    tags: ['重要'],
    coverColor: '#16213e',
    embedding: [0.85, 0.25, 0.88, 0.12],
    dateAdded: '2024-01-20',
    notes: '',
    isRead: true,
  },
  {
    id: 'p3',
    title: 'GPT-3: Language Models are Few-Shot Learners',
    authors: ['Brown, T.', 'Mann, B.', 'Ryder, N.'],
    year: 2020,
    journal: 'NeurIPS',
    doi: '10.48550/arXiv.2005.14165',
    abstract: 'Recent work has demonstrated substantial gains on many NLP tasks and benchmarks by pre-training on a large corpus of text followed by fine-tuning on a specific task.',
    category: ['機械学習', 'NLP', 'LLM'],
    tags: ['要再読'],
    coverColor: '#0f3460',
    embedding: [0.82, 0.28, 0.85, 0.15],
    dateAdded: '2024-02-01',
    notes: 'In-context learningの概念を導入。',
    isRead: false, // 未読
  },
  {
    id: 'p4',
    title: 'Deep Residual Learning for Image Recognition',
    authors: ['He, K.', 'Zhang, X.', 'Ren, S.'],
    year: 2016,
    journal: 'CVPR',
    doi: '10.1109/CVPR.2016.90',
    abstract: 'Deeper neural networks are more difficult to train. We present a residual learning framework to ease the training of networks that are substantially deeper than those used previously.',
    category: ['機械学習', 'Computer Vision'],
    tags: ['重要', '実装済み'],
    coverColor: '#533483',
    embedding: [0.6, 0.9, 0.3, 0.7],
    dateAdded: '2024-01-10',
    notes: 'Skip connectionの重要性。',
    isRead: true,
  },
  {
    id: 'p5',
    title: 'Vision Transformer (ViT)',
    authors: ['Dosovitskiy, A.', 'Beyer, L.', 'Kolesnikov, A.'],
    year: 2020,
    journal: 'ICLR',
    doi: '10.48550/arXiv.2010.11929',
    abstract: 'While the Transformer architecture has become the de-facto standard for natural language processing tasks, its applications to computer vision remain limited.',
    category: ['機械学習', 'Computer Vision'],
    tags: [],
    coverColor: '#4a0e4e',
    embedding: [0.65, 0.88, 0.35, 0.72],
    dateAdded: '2024-02-10',
    notes: '',
    isRead: false, // 未読
  },
  {
    id: 'p6',
    title: 'YOLO: Real-Time Object Detection',
    authors: ['Redmon, J.', 'Divvala, S.', 'Girshick, R.'],
    year: 2016,
    journal: 'CVPR',
    doi: '10.1109/CVPR.2016.91',
    abstract: 'We present YOLO, a new approach to object detection. Prior work on object detection repurposes classifiers to perform detection.',
    category: ['機械学習', 'Computer Vision'],
    tags: ['実装済み'],
    coverColor: '#610345',
    embedding: [0.58, 0.92, 0.28, 0.75],
    dateAdded: '2024-01-25',
    notes: 'リアルタイム検出の基礎。',
    isRead: true,
  },
  {
    id: 'p7',
    title: 'Model Predictive Control for Autonomous Vehicles',
    authors: ['Kong, J.', 'Pfeiffer, M.', 'Schildbach, G.'],
    year: 2015,
    journal: 'IEEE IV',
    doi: '10.1109/IVS.2015.7225830',
    abstract: 'This paper presents a Model Predictive Control approach for autonomous vehicle path tracking and obstacle avoidance.',
    category: ['ロボティクス', '制御理論'],
    tags: ['重要'],
    coverColor: '#1b4332',
    embedding: [0.3, 0.4, 0.2, 0.9],
    dateAdded: '2024-02-05',
    notes: 'MPC（モデル予測制御）の自動運転への応用例。',
    isRead: false, // 未読
  },
  {
    id: 'p8',
    title: 'ORB-SLAM: A Versatile and Accurate Monocular SLAM System',
    authors: ['Mur-Artal, R.', 'Montiel, J.', 'Tardos, J.'],
    year: 2015,
    journal: 'IEEE TRO',
    doi: '10.1109/TRO.2015.2463671',
    abstract: 'This paper presents ORB-SLAM, a feature-based monocular SLAM system that operates in real time, in small and large indoor and outdoor environments.',
    category: ['ロボティクス', 'SLAM'],
    tags: [],
    coverColor: '#2d6a4f',
    embedding: [0.35, 0.38, 0.25, 0.88],
    dateAdded: '2024-01-18',
    notes: '',
    isRead: true,
  },
  {
    id: 'p9',
    title: 'LiDAR-based SLAM for Autonomous Driving',
    authors: ['Zhang, J.', 'Singh, S.'],
    year: 2014,
    journal: 'RSS',
    doi: '10.15607/RSS.2014.X.007',
    abstract: 'We propose a real-time method for odometry and mapping using a 3D lidar moving in 6-DOF.',
    category: ['ロボティクス', 'SLAM'],
    tags: ['重要'],
    coverColor: '#40916c',
    embedding: [0.32, 0.42, 0.22, 0.92],
    dateAdded: '2024-02-15',
    notes: 'LOAM（LiDAR Odometry and Mapping）の原論文。',
    isRead: true,
  },
  {
    id: 'p10',
    title: 'Aerodynamic Design of the Boeing 787 Dreamliner',
    authors: ['Vassberg, J.', 'DeHaan, M.', 'Sclafani, A.'],
    year: 2008,
    journal: 'AIAA',
    doi: '10.2514/6.2008-291',
    abstract: 'This paper describes the aerodynamic design of the Boeing 787 Dreamliner, focusing on drag reduction and fuel efficiency.',
    category: ['自動車・航空工学', '空力設計'],
    tags: ['参照用'],
    coverColor: '#003566',
    embedding: [0.1, 0.15, 0.95, 0.2],
    dateAdded: '2024-02-20',
    notes: '787のブレンデッドウィングレット設計について詳細。',
    isRead: false, // 未読
  },
  {
    id: 'p11',
    title: 'Electric Vehicle Battery Thermal Management',
    authors: ['Pesaran, A.', 'Keyser, M.', 'Kim, G.'],
    year: 2013,
    journal: 'SAE',
    doi: '10.4271/2013-01-1520',
    abstract: 'This paper reviews various thermal management strategies for lithium-ion batteries in electric vehicles.',
    category: ['自動車・航空工学', 'パワトレ'],
    tags: [],
    coverColor: '#001d3d',
    embedding: [0.12, 0.18, 0.92, 0.25],
    dateAdded: '2024-01-28',
    notes: '',
    isRead: false, // 未読
  },
  {
    id: 'p12',
    title: 'Hybrid Powertrain Optimization Strategies',
    authors: ['Sciarretta, A.', 'Guzzella, L.'],
    year: 2007,
    journal: 'IEEE CST',
    doi: '10.1109/MCS.2007.338280',
    abstract: 'This paper surveys control strategies for hybrid electric vehicles with a focus on fuel economy optimization.',
    category: ['自動車・航空工学', 'パワトレ'],
    tags: ['重要'],
    coverColor: '#023e8a',
    embedding: [0.15, 0.2, 0.9, 0.28],
    dateAdded: '2024-02-08',
    notes: 'エネルギー管理戦略（EMS）の比較論文。',
    isRead: true,
  },
];

// カテゴリごとにグループ化
const groupByCategory = (papers) => {
  const groups = {};
  papers.forEach(paper => {
    const mainCategory = paper.category.slice(0, 2).join(' > ');
    if (!groups[mainCategory]) {
      groups[mainCategory] = {
        name: mainCategory,
        papers: [],
        keywords: new Set(),
      };
    }
    groups[mainCategory].papers.push(paper);
    paper.tags.forEach(tag => groups[mainCategory].keywords.add(tag));
  });
  return Object.values(groups);
};

// ドラッグ中の破線描画用コンポーネント（分離してレンダリング最適化）
const DragLayer = React.memo(({ draggingCluster, dragPosition, clusters }) => {
  if (!draggingCluster) return null;
  
  return (
    <svg style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 999,
    }}>
      {clusters.map((other) => {
        if (other.id === draggingCluster.id) return null;
        
        // 同じ親カテゴリの場合のみ線を引く
        const cat1 = draggingCluster.name?.split(' > ')[0];
        const cat2 = other.name.split(' > ')[0];
        if (cat1 !== cat2) return null;
        
        return (
          <line
            key={`drag-${other.id}`}
            x1={dragPosition.x}
            y1={dragPosition.y}
            x2={other.x}
            y2={other.y}
            stroke="rgba(255,215,0,0.25)"
            strokeWidth="1.5"
            strokeDasharray="4,8"
          />
        );
      })}
    </svg>
  );
});

// ============================================
// メインアプリケーション
// ============================================
const PaperManager = () => {
  const [papers] = useState(MOCK_PAPERS);
  const [clusters, setClusters] = useState([]);
  const [hoveredCluster, setHoveredCluster] = useState(null);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState('mindmap');
  const [searchQuery, setSearchQuery] = useState('');
  const canvasRef = useRef(null);

  // クラスタ位置の計算
  useEffect(() => {
    const groups = groupByCategory(papers);
    const centerX = 500;
    const centerY = 350;
    const radius = 220;
    
    const positioned = groups.map((group, i) => {
      const angle = (i / groups.length) * 2 * Math.PI - Math.PI / 2;
      return {
        ...group,
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
        id: `cluster-${i}`,
      };
    });
    setClusters(positioned);
  }, [papers]);

  // 論文の表紙コンポーネント
  const PaperCover = ({ paper, index, total, isExpanded, onClick, onDoubleClick, isArrangeMode }) => {
    // 配置換えモード中は展開しない
    const effectiveExpanded = isExpanded && !isArrangeMode;
    
    const baseOffset = effectiveExpanded ? 0 : index * 4;
    const expandedAngle = effectiveExpanded ? (index - (total - 1) / 2) * 35 : 0;
    const expandedRadius = effectiveExpanded ? 85 : 0;
    
    const x = effectiveExpanded ? Math.sin(expandedAngle * Math.PI / 180) * expandedRadius : baseOffset;
    const y = effectiveExpanded ? -Math.cos(expandedAngle * Math.PI / 180) * expandedRadius + 30 : -baseOffset;
    const rotation = effectiveExpanded ? expandedAngle * 0.3 : index * 1.5;
    const scale = effectiveExpanded ? 1.05 : 1 - index * 0.02;
    const zIndex = effectiveExpanded ? total - index : total - index;
    
    // イージング関数: cubic-bezier for smooth spring-like motion
    const easing = effectiveExpanded 
      ? 'cubic-bezier(0.34, 1.56, 0.64, 1)' // overshoot for expansion
      : 'cubic-bezier(0.4, 0, 0.2, 1)'; // smooth ease-out for collapse
    
    const duration = effectiveExpanded ? '0.4s' : '0.3s';
    const delay = effectiveExpanded ? `${index * 0.03}s` : `${(total - index - 1) * 0.02}s`;
    
    return (
      <div
        onClick={(e) => { e.stopPropagation(); onClick(paper); }}
        onDoubleClick={(e) => { e.stopPropagation(); onDoubleClick(paper); }}
        style={{
          position: 'absolute',
          width: '90px',
          height: '120px',
          background: `linear-gradient(145deg, ${paper.coverColor}, ${paper.coverColor}dd)`,
          borderRadius: '4px',
          boxShadow: isExpanded 
            ? '0 12px 40px rgba(0,0,0,0.4), 0 0 20px rgba(255,255,255,0.1)' 
            : `0 ${4 + index * 2}px ${10 + index * 3}px rgba(0,0,0,0.3)`,
          transform: `translate(${x}px, ${y}px) rotate(${rotation}deg) scale(${scale})`,
          transition: `transform ${duration} ${easing} ${delay}, box-shadow 0.3s ease`,
          zIndex,
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          padding: '8px',
          border: selectedPaper?.id === paper.id ? '2px solid #ffd700' : '1px solid rgba(255,255,255,0.15)',
          overflow: 'hidden',
        }}
      >
        {/* 論文タイトル（表紙に表示） */}
        <div style={{
          fontSize: '8px',
          fontWeight: '600',
          color: '#fff',
          lineHeight: 1.3,
          marginBottom: '6px',
          opacity: isExpanded ? 1 : 0.9,
          textShadow: '0 1px 2px rgba(0,0,0,0.5)',
        }}>
          {paper.title.length > 45 ? paper.title.slice(0, 45) + '...' : paper.title}
        </div>
        
        {/* 著者・年 */}
        <div style={{
          fontSize: '7px',
          color: 'rgba(255,255,255,0.7)',
          marginTop: 'auto',
        }}>
          {paper.authors[0].split(',')[0]} et al.
        </div>
        <div style={{
          fontSize: '9px',
          fontWeight: '700',
          color: 'rgba(255,255,255,0.9)',
        }}>
          {paper.year}
        </div>
        
        {/* 未読インジケータ（未読の場合のみ表示） */}
        {!paper.isRead && (
          <div style={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #ffd700, #ffaa00)',
            boxShadow: '0 0 8px rgba(255, 215, 0, 0.6)',
            animation: 'pulse 2s ease-in-out infinite',
          }} />
        )}
      </div>
    );
  };

  // クラスタコンポーネント（メモ化して不要な再レンダリングを防ぐ）
  const Cluster = React.memo(({ cluster, isHovered, onHover, onLeave, style, isArrangeMode, isBouncingBack, shakeDirection, onDelete, isDragging, dragPosition }) => {
    const [localHover, setLocalHover] = useState(false);
    const effectiveHover = (isHovered || localHover) && !isDragging;
    
    // 配置換えモード時はスケール変更なし（扇状広がりもなし）
    const arrangeScale = isArrangeMode ? 0.9 : 1;
    const hoverScale = (!isArrangeMode && effectiveHover) ? 1.08 : 1; // 配置換え中はホバーでスケール変更しない
    const dragScale = isDragging ? 1.05 : 1;
    const finalScale = arrangeScale * hoverScale * dragScale;
    
    // ドラッグ中は dragPosition を使用、それ以外は cluster の位置
    const displayX = isDragging && dragPosition ? dragPosition.x : cluster.x;
    const displayY = isDragging && dragPosition ? dragPosition.y : cluster.y;
    
    // トランジション設定
    let transition;
    if (isDragging) {
      transition = 'none'; // ドラッグ中はトランジションなし
    } else if (isBouncingBack) {
      transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)'; // バウンス
    } else {
      transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
    }
    
    return (
      <div
        data-cluster={cluster.id}
        onMouseEnter={() => { 
          setLocalHover(true); 
          onHover(cluster); // 配置換えモードでもホバー情報は伝える（プロパティパネル表示用）
        }}
        onMouseLeave={() => { setLocalHover(false); onLeave(); }}
        style={{
          position: 'absolute',
          left: displayX,
          top: displayY,
          transform: `translate(-50%, -50%) scale(${finalScale})`,
          transition,
          zIndex: isDragging ? 1000 : (effectiveHover ? 100 : 10),
          animation: (isArrangeMode && !isDragging) ? `shake-${shakeDirection > 0 ? 'cw' : 'ccw'} 0.5s ease-in-out infinite` : 'none',
          cursor: isArrangeMode ? (isDragging ? 'grabbing' : 'grab') : 'default',
          ...style,
        }}
      >
        {/* 配置換えモード時の×ボタン */}
        {isArrangeMode && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(cluster);
            }}
            style={{
              position: 'absolute',
              top: '-45px',
              left: '-25px',
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ff4757, #ff6b6b)',
              border: '2px solid rgba(255,255,255,0.2)',
              color: '#fff',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 15px rgba(255,71,87,0.4)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              zIndex: 200,
              animation: 'none', // ×ボタンは揺れない
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.15)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(255,71,87,0.6)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(255,71,87,0.4)';
            }}
          >
            ×
          </button>
        )}
        {/* 論文カードの積み重ね */}
        <div style={{
          position: 'relative',
          width: '90px',
          height: '120px',
        }}>
          {cluster.papers.slice(0, 5).map((paper, i) => (
            <PaperCover
              key={paper.id}
              paper={paper}
              index={i}
              total={Math.min(cluster.papers.length, 5)}
              isExpanded={effectiveHover}
              onClick={setSelectedPaper}
              onDoubleClick={(p) => alert(`PDFビューアで開く: ${p.title}`)}
              isArrangeMode={isArrangeMode}
            />
          ))}
        </div>
        
        {/* カテゴリラベル - 配置換えモード時はマージン変更なし、色替えのみ */}
        <div style={{
          marginTop: (effectiveHover && !isArrangeMode) ? '100px' : '20px',
          textAlign: 'center',
          transition: 'margin-top 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}>
          <div style={{
            background: effectiveHover 
              ? 'linear-gradient(135deg, rgba(255,215,0,0.2), rgba(255,215,0,0.1))' 
              : 'rgba(30,30,40,0.8)',
            backdropFilter: 'blur(8px)',
            padding: '6px 14px',
            borderRadius: '20px',
            border: effectiveHover ? '1px solid rgba(255,215,0,0.4)' : '1px solid rgba(255,255,255,0.1)',
            display: 'inline-block',
            transition: 'all 0.3s ease',
          }}>
            <span style={{
              fontSize: '11px',
              fontWeight: '600',
              color: effectiveHover ? '#ffd700' : '#e0e0e0',
              letterSpacing: '0.5px',
              transition: 'color 0.3s ease',
            }}>
              {cluster.name}
            </span>
            <span style={{
              fontSize: '10px',
              color: 'rgba(255,255,255,0.5)',
              marginLeft: '6px',
            }}>
              {cluster.papers.length}件
            </span>
          </div>
        </div>
      </div>
    );
  });

  // サイドバーコンポーネント
  const Sidebar = () => {
    const categories = [...new Set(papers.map(p => p.category[0]))];
    
    return (
      <div
        onMouseEnter={() => setSidebarOpen(true)}
        onMouseLeave={() => setSidebarOpen(false)}
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          width: sidebarOpen ? '260px' : '48px',
          background: 'linear-gradient(180deg, #0d0d14 0%, #12121a 100%)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          zIndex: 1000,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* ロゴエリア */}
        <div style={{
          padding: '16px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <div style={{
            width: '28px',
            height: '28px',
            background: 'linear-gradient(135deg, #ffd700, #ff8c00)',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            flexShrink: 0,
          }}>
            📚
          </div>
          <span style={{
            fontSize: '14px',
            fontWeight: '700',
            color: '#fff',
            opacity: sidebarOpen ? 1 : 0,
            transition: 'opacity 0.2s',
            whiteSpace: 'nowrap',
          }}>
            Paper Mind
          </span>
        </div>
        
        {/* ナビゲーション */}
        <div style={{ padding: '12px 8px', flex: 1, overflowY: 'auto' }}>
          {[
            { icon: '🏠', label: 'すべての論文', count: papers.length },
            { icon: '⭐', label: 'お気に入り', count: papers.filter(p => p.tags.includes('重要')).length },
            { icon: '🕐', label: '最近追加', count: 5 },
            { icon: '📖', label: '未読', count: 3 },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 12px',
              borderRadius: '8px',
              cursor: 'pointer',
              marginBottom: '2px',
              background: i === 0 ? 'rgba(255,215,0,0.1)' : 'transparent',
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.background = i === 0 ? 'rgba(255,215,0,0.1)' : 'transparent'}
            >
              <span style={{ fontSize: '16px', flexShrink: 0 }}>{item.icon}</span>
              <span style={{
                fontSize: '13px',
                color: i === 0 ? '#ffd700' : '#a0a0a0',
                opacity: sidebarOpen ? 1 : 0,
                transition: 'opacity 0.2s',
                whiteSpace: 'nowrap',
                flex: 1,
              }}>
                {item.label}
              </span>
              {sidebarOpen && (
                <span style={{
                  fontSize: '11px',
                  color: 'rgba(255,255,255,0.3)',
                  background: 'rgba(255,255,255,0.05)',
                  padding: '2px 8px',
                  borderRadius: '10px',
                }}>
                  {item.count}
                </span>
              )}
            </div>
          ))}
          
          {/* カテゴリセクション */}
          {sidebarOpen && (
            <div style={{ marginTop: '20px' }}>
              <div style={{
                fontSize: '10px',
                fontWeight: '600',
                color: 'rgba(255,255,255,0.3)',
                letterSpacing: '1px',
                padding: '8px 12px',
                textTransform: 'uppercase',
              }}>
                カテゴリ
              </div>
              {categories.map((cat, i) => {
                const subCats = [...new Set(papers.filter(p => p.category[0] === cat).map(p => p.category[1]))];
                return (
                  <div key={i}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 12px',
                      cursor: 'pointer',
                    }}>
                      <span style={{ fontSize: '12px' }}>📁</span>
                      <span style={{ fontSize: '12px', color: '#c0c0c0' }}>{cat}</span>
                    </div>
                    {subCats.map((sub, j) => (
                      <div key={j} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 12px 6px 32px',
                        cursor: 'pointer',
                        fontSize: '11px',
                        color: '#808080',
                      }}>
                        <span style={{ opacity: 0.5 }}>└</span>
                        {sub}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
          
          {/* タグセクション */}
          {sidebarOpen && (
            <div style={{ marginTop: '20px' }}>
              <div style={{
                fontSize: '10px',
                fontWeight: '600',
                color: 'rgba(255,255,255,0.3)',
                letterSpacing: '1px',
                padding: '8px 12px',
                textTransform: 'uppercase',
              }}>
                タグ
              </div>
              <div style={{ padding: '4px 12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {['重要', '要再読', '実装済み', '参照用'].map((tag, i) => (
                  <span key={i} style={{
                    fontSize: '10px',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    background: tag === '重要' ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.05)',
                    color: tag === '重要' ? '#ffd700' : '#a0a0a0',
                    border: '1px solid',
                    borderColor: tag === '重要' ? 'rgba(255,215,0,0.3)' : 'rgba(255,255,255,0.1)',
                    cursor: 'pointer',
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // プロパティパネルコンポーネント
  const PropertyPanel = () => {
    if (!hoveredCluster && !selectedPaper) return null;
    
    // クラスタ情報表示
    if (hoveredCluster && !selectedPaper) {
      const cluster = hoveredCluster;
      const years = cluster.papers.map(p => p.year);
      const allKeywords = cluster.papers.flatMap(p => p.tags);
      const keywordCounts = allKeywords.reduce((acc, kw) => {
        acc[kw] = (acc[kw] || 0) + 1;
        return acc;
      }, {});
      
      return (
        <div style={{
          position: 'fixed',
          right: '20px',
          top: '80px',
          width: '280px',
          background: 'linear-gradient(180deg, rgba(20,20,28,0.95) 0%, rgba(15,15,22,0.98) 100%)',
          backdropFilter: 'blur(20px)',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.08)',
          padding: '20px',
          zIndex: 500,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}>
          <div style={{
            fontSize: '10px',
            fontWeight: '600',
            color: 'rgba(255,215,0,0.8)',
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
            marginBottom: '8px',
          }}>
            📁 カテゴリ情報
          </div>
          <div style={{
            fontSize: '16px',
            fontWeight: '700',
            color: '#fff',
            marginBottom: '16px',
          }}>
            {cluster.name}
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '10px',
              padding: '12px',
            }}>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#ffd700' }}>
                {cluster.papers.length}
              </div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)' }}>論文数</div>
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '10px',
              padding: '12px',
            }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#4ade80' }}>
                {Math.min(...years)} - {Math.max(...years)}
              </div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)' }}>年代範囲</div>
            </div>
          </div>
          
          {Object.keys(keywordCounts).length > 0 && (
            <>
              <div style={{
                fontSize: '10px',
                fontWeight: '600',
                color: 'rgba(255,255,255,0.4)',
                marginBottom: '8px',
              }}>
                タグ
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                {Object.entries(keywordCounts).map(([kw, count], i) => (
                  <span key={i} style={{
                    fontSize: '10px',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    background: 'rgba(255,215,0,0.1)',
                    color: '#ffd700',
                    border: '1px solid rgba(255,215,0,0.2)',
                  }}>
                    {kw} ({count})
                  </span>
                ))}
              </div>
            </>
          )}
          
          <div style={{
            fontSize: '10px',
            fontWeight: '600',
            color: 'rgba(255,255,255,0.4)',
            marginBottom: '8px',
          }}>
            代表論文
          </div>
          {cluster.papers.slice(0, 3).map((paper, i) => (
            <div key={i} style={{
              fontSize: '11px',
              color: 'rgba(255,255,255,0.7)',
              padding: '6px 0',
              borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.05)' : 'none',
            }}>
              • {paper.title.slice(0, 35)}...
            </div>
          ))}
        </div>
      );
    }
    
    // 個別論文情報表示
    if (selectedPaper) {
      const paper = selectedPaper;
      return (
        <div style={{
          position: 'fixed',
          right: '20px',
          top: '80px',
          width: '300px',
          maxHeight: 'calc(100vh - 120px)',
          overflowY: 'auto',
          background: 'linear-gradient(180deg, rgba(20,20,28,0.95) 0%, rgba(15,15,22,0.98) 100%)',
          backdropFilter: 'blur(20px)',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.08)',
          padding: '20px',
          zIndex: 500,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}>
          {/* 表紙画像エリア */}
          <div style={{
            width: '100%',
            height: '160px',
            background: `linear-gradient(145deg, ${paper.coverColor}, ${paper.coverColor}dd)`,
            borderRadius: '12px',
            marginBottom: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '16px',
            position: 'relative',
          }}>
            <div style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#fff',
              textAlign: 'center',
              lineHeight: 1.4,
              textShadow: '0 2px 4px rgba(0,0,0,0.3)',
            }}>
              {paper.title}
            </div>
            <div style={{
              position: 'absolute',
              bottom: '12px',
              right: '12px',
              fontSize: '18px',
              fontWeight: '700',
              color: 'rgba(255,255,255,0.3)',
            }}>
              {paper.year}
            </div>
            
            {/* 閉じるボタン */}
            <button
              onClick={() => setSelectedPaper(null)}
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.3)',
                border: 'none',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              ×
            </button>
          </div>
          
          {/* タイトル */}
          <div style={{
            fontSize: '15px',
            fontWeight: '700',
            color: '#fff',
            lineHeight: 1.4,
            marginBottom: '12px',
          }}>
            {paper.title}
          </div>
          
          {/* メタ情報 */}
          <div style={{ marginBottom: '16px' }}>
            {[
              { icon: '👤', label: paper.authors.join(', ') },
              { icon: '📅', label: paper.year },
              { icon: '📰', label: paper.journal },
              { icon: '🔗', label: `DOI: ${paper.doi}` },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                fontSize: '11px',
                color: 'rgba(255,255,255,0.6)',
                marginBottom: '6px',
              }}>
                <span>{item.icon}</span>
                <span style={{ wordBreak: 'break-all' }}>{item.label}</span>
              </div>
            ))}
          </div>
          
          {/* カテゴリパス */}
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '8px',
            padding: '10px 12px',
            marginBottom: '12px',
          }}>
            <div style={{
              fontSize: '10px',
              color: 'rgba(255,255,255,0.4)',
              marginBottom: '4px',
            }}>
              📁 カテゴリ
            </div>
            <div style={{
              fontSize: '12px',
              color: '#4ade80',
            }}>
              {paper.category.join(' > ')}
            </div>
          </div>
          
          {/* タグ */}
          {paper.tags.length > 0 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{
                fontSize: '10px',
                color: 'rgba(255,255,255,0.4)',
                marginBottom: '6px',
              }}>
                🏷️ タグ
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {paper.tags.map((tag, i) => (
                  <span key={i} style={{
                    fontSize: '10px',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    background: tag === '重要' ? 'rgba(255,215,0,0.15)' : 'rgba(74,222,128,0.15)',
                    color: tag === '重要' ? '#ffd700' : '#4ade80',
                    border: '1px solid',
                    borderColor: tag === '重要' ? 'rgba(255,215,0,0.3)' : 'rgba(74,222,128,0.3)',
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* アブストラクト */}
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '12px',
          }}>
            <div style={{
              fontSize: '10px',
              color: 'rgba(255,255,255,0.4)',
              marginBottom: '6px',
            }}>
              📝 アブストラクト
            </div>
            <div style={{
              fontSize: '11px',
              color: 'rgba(255,255,255,0.7)',
              lineHeight: 1.6,
            }}>
              {paper.abstract.slice(0, 200)}...
            </div>
          </div>
          
          {/* メモ */}
          {paper.notes && (
            <div style={{
              background: 'rgba(255,215,0,0.05)',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '16px',
              border: '1px solid rgba(255,215,0,0.1)',
            }}>
              <div style={{
                fontSize: '10px',
                color: 'rgba(255,215,0,0.6)',
                marginBottom: '6px',
              }}>
                📝 メモ
              </div>
              <div style={{
                fontSize: '11px',
                color: 'rgba(255,255,255,0.8)',
                lineHeight: 1.5,
              }}>
                {paper.notes}
              </div>
            </div>
          )}
          
          {/* アクションボタン */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #ffd700, #ff8c00)',
              border: 'none',
              color: '#000',
              fontWeight: '600',
              fontSize: '12px',
              cursor: 'pointer',
            }}>
              📖 開く
            </button>
            <button style={{
              padding: '10px 16px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              fontSize: '12px',
              cursor: 'pointer',
            }}>
              📤
            </button>
          </div>
        </div>
      );
    }
    
    return null;
  };

  // ヘッダーコンポーネント
  const Header = () => (
    <div style={{
      position: 'fixed',
      top: 0,
      left: '48px',
      right: 0,
      height: '60px',
      background: 'linear-gradient(180deg, rgba(15,15,22,0.98) 0%, rgba(15,15,22,0.9) 100%)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      zIndex: 900,
    }}>
      {/* 検索バー */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '12px',
        padding: '10px 16px',
        width: '400px',
        border: '1px solid rgba(255,255,255,0.08)',
      }}>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>🔍</span>
        <input
          type="text"
          placeholder="論文を検索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#fff',
            fontSize: '13px',
            width: '100%',
          }}
        />
        <span style={{
          fontSize: '10px',
          color: 'rgba(255,255,255,0.3)',
          background: 'rgba(255,255,255,0.05)',
          padding: '4px 8px',
          borderRadius: '6px',
        }}>
          ⌘K
        </span>
      </div>
      
      {/* ビュー切り替え */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '10px',
        padding: '4px',
      }}>
        {[
          { id: 'mindmap', icon: '🕸️', label: 'マップ' },
          { id: 'grid', icon: '⊞', label: 'グリッド' },
          { id: 'list', icon: '☰', label: 'リスト' },
        ].map(view => (
          <button
            key={view.id}
            onClick={() => setViewMode(view.id)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              background: viewMode === view.id ? 'rgba(255,215,0,0.15)' : 'transparent',
              border: viewMode === view.id ? '1px solid rgba(255,215,0,0.3)' : '1px solid transparent',
              color: viewMode === view.id ? '#ffd700' : 'rgba(255,255,255,0.5)',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>{view.icon}</span>
            <span>{view.label}</span>
          </button>
        ))}
      </div>
      
      {/* 右側アクション */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button style={{
          padding: '10px 16px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #ffd700, #ff8c00)',
          border: 'none',
          color: '#000',
          fontWeight: '600',
          fontSize: '12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}>
          <span>+</span>
          <span>PDF追加</span>
        </button>
        <button style={{
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          color: '#fff',
          fontSize: '14px',
          cursor: 'pointer',
        }}>
          ⚙️
        </button>
      </div>
    </div>
  );

  // ステータスバー
  const StatusBar = () => (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: '48px',
      right: 0,
      height: '32px',
      background: 'rgba(10,10,15,0.95)',
      borderTop: '1px solid rgba(255,255,255,0.05)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px',
      fontSize: '11px',
      color: 'rgba(255,255,255,0.4)',
      zIndex: 900,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <span>📚 論文数: {papers.length}</span>
        <span>📁 カテゴリ: {clusters.length}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ color: '#4ade80' }}>✓ 同期完了</span>
        <span>最終更新: {new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  );

  // マップのパン（移動）状態
  const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  
  // 配置換えモード状態
  const [isArrangeMode, setIsArrangeMode] = useState(false);
  const [arrangeProgress, setArrangeProgress] = useState(0); // 0-100%
  const [isHoldingForArrange, setIsHoldingForArrange] = useState(false);
  const [isBouncingBack, setIsBouncingBack] = useState(false); // 復帰アニメーション中
  const arrangeTimerRef = useRef(null);
  const arrangeStartTimeRef = useRef(null);
  
  // 削除確認ダイアログ
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { cluster, x, y }
  
  // クラスタの揺れアニメーション用（各クラスタにランダムな方向を割り当て）
  const [clusterShakeDirections, setClusterShakeDirections] = useState({});
  
  // クラスタドラッグ状態
  const [draggingCluster, setDraggingCluster] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 }); // ドラッグ中の位置（clusters状態とは別管理）
  
  // パン操作のハンドラー
  const handleMouseDown = useCallback((e) => {
    // ホイールクリック（中ボタン）
    if (e.button === 1) {
      e.preventDefault();
      
      // 配置換えモード中は何もしない
      if (isArrangeMode) return;
      
      // 中ボタンを押した位置を記録
      const startPos = { x: e.clientX, y: e.clientY };
      setPanStart({ x: e.clientX - mapOffset.x, y: e.clientY - mapOffset.y });
      
      // まずはパン準備状態にする（まだパン開始ではない）
      setIsPanning(false);
      setIsHoldingForArrange(false);
      
      // 0.2秒後に配置換えモード移行を開始（ドラッグしていなければ）
      const arrangeDelayTimer = setTimeout(() => {
        // この時点でまだ同じ位置にいるか確認するためのフラグをセット
        arrangeStartTimeRef.current = Date.now();
        setIsHoldingForArrange(true);
        
        // プログレス更新タイマー
        arrangeTimerRef.current = setInterval(() => {
          const elapsed = Date.now() - arrangeStartTimeRef.current;
          const progress = Math.min((elapsed / 1500) * 100, 100); // 1.5秒で完了
          setArrangeProgress(progress);
          
          // 1.5秒経過で配置換えモードに移行
          if (elapsed >= 1500) {
            clearInterval(arrangeTimerRef.current);
            setIsHoldingForArrange(false);
            setArrangeProgress(0);
            
            // バウンス復帰アニメーション開始
            setIsBouncingBack(true);
            setTimeout(() => {
              setIsBouncingBack(false);
            }, 500);
            
            setIsArrangeMode(true);
            
            // 各クラスタにランダムな揺れ方向を割り当て
            const directions = {};
            clusters.forEach(c => {
              directions[c.id] = Math.random() > 0.5 ? 1 : -1;
            });
            setClusterShakeDirections(directions);
          }
        }, 16);
      }, 200); // 0.2秒の猶予
      
      // マウス移動を監視してパンかどうか判定
      const moveThreshold = 5; // 5px以上動いたらパンと判定
      
      const handleInitialMove = (moveEvent) => {
        const dx = moveEvent.clientX - startPos.x;
        const dy = moveEvent.clientY - startPos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > moveThreshold) {
          // パン開始 - 配置換えタイマーをキャンセル
          clearTimeout(arrangeDelayTimer);
          clearInterval(arrangeTimerRef.current);
          setIsHoldingForArrange(false);
          setArrangeProgress(0);
          setIsPanning(true);
          
          // このリスナーは役目を終えたので削除
          window.removeEventListener('mousemove', handleInitialMove);
        }
      };
      
      const handleInitialUp = () => {
        clearTimeout(arrangeDelayTimer);
        window.removeEventListener('mousemove', handleInitialMove);
        window.removeEventListener('mouseup', handleInitialUp);
      };
      
      window.addEventListener('mousemove', handleInitialMove);
      window.addEventListener('mouseup', handleInitialUp);
    }
    
    // 左クリック - 配置換えモード中のクラスタドラッグ
    if (e.button === 0 && isArrangeMode) {
      const clusterEl = e.target.closest('[data-cluster]');
      if (clusterEl) {
        const clusterId = clusterEl.getAttribute('data-cluster');
        const cluster = clusters.find(c => c.id === clusterId);
        if (cluster) {
          e.preventDefault();
          setDraggingCluster(cluster);
          setDragPosition({ x: cluster.x, y: cluster.y }); // 初期位置を設定
          setDragOffset({
            x: e.clientX - cluster.x - mapOffset.x,
            y: e.clientY - cluster.y - mapOffset.y - 60, // ヘッダー分のオフセット
          });
        }
      }
    }
  }, [mapOffset, isArrangeMode, clusters]);

  const handleMouseMove = useCallback((e) => {
    // マップパン
    if (isPanning && !isArrangeMode) {
      setMapOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    }
    
    // クラスタドラッグ - dragPositionのみ更新（clustersは触らない）
    if (draggingCluster && isArrangeMode) {
      const newX = e.clientX - dragOffset.x - mapOffset.x;
      const newY = e.clientY - dragOffset.y - mapOffset.y - 60;
      setDragPosition({ x: newX, y: newY });
    }
  }, [isPanning, panStart, isArrangeMode, draggingCluster, dragOffset, mapOffset]);
  
  const handleMouseUp = useCallback((e) => {
    if (e.button === 1) {
      setIsPanning(false);
      
      // 配置換えモードへの移行をキャンセル
      if (isHoldingForArrange) {
        clearInterval(arrangeTimerRef.current);
        setIsHoldingForArrange(false);
        setArrangeProgress(0);
      }
    }
    
    // 左クリック離す - ドラッグ終了、clustersを更新
    if (e.button === 0 && draggingCluster) {
      // ドロップ時にclustersの位置を確定
      setClusters(prev => prev.map(c => 
        c.id === draggingCluster.id 
          ? { ...c, x: dragPosition.x, y: dragPosition.y }
          : c
      ));
      setDraggingCluster(null);
    }
  }, [isHoldingForArrange, draggingCluster, dragPosition]);
  
  // 配置換えモードを終了
  const exitArrangeMode = useCallback(() => {
    setIsArrangeMode(false);
    setClusterShakeDirections({});
    setDraggingCluster(null);
  }, []);
  
  // クラスタ削除
  const handleDeleteCluster = useCallback((cluster) => {
    setClusters(prev => prev.filter(c => c.id !== cluster.id));
    setDeleteConfirm(null);
  }, []);
  
  // グローバルなマウスイベントリスナー
  useEffect(() => {
    const handleGlobalMouseUp = (e) => {
      if (e.button === 1) {
        setIsPanning(false);
        if (isHoldingForArrange) {
          clearInterval(arrangeTimerRef.current);
          setIsHoldingForArrange(false);
          setArrangeProgress(0);
        }
      }
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [isHoldingForArrange]);
  
  // ESCキーで配置換えモード終了
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isArrangeMode) {
        exitArrangeMode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isArrangeMode, exitArrangeMode]);
  
  // 削除確認ダイアログコンポーネント
  const DeleteConfirmDialog = () => {
    if (!deleteConfirm) return null;
    
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
      }}
      onClick={() => setDeleteConfirm(null)}
      >
        <div 
          style={{
            background: 'linear-gradient(180deg, #1a1a24 0%, #12121a 100%)',
            borderRadius: '16px',
            border: '1px solid rgba(255,100,100,0.3)',
            padding: '24px',
            maxWidth: '400px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(255,100,100,0.1)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px',
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'rgba(255,100,100,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
            }}>
              ⚠️
            </div>
            <div>
              <div style={{
                fontSize: '16px',
                fontWeight: '700',
                color: '#fff',
              }}>
                カテゴリを削除
              </div>
              <div style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.5)',
              }}>
                この操作は取り消せません
              </div>
            </div>
          </div>
          
          <div style={{
            background: 'rgba(255,100,100,0.08)',
            borderRadius: '10px',
            padding: '16px',
            marginBottom: '20px',
            border: '1px solid rgba(255,100,100,0.15)',
          }}>
            <div style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#ff6b6b',
              marginBottom: '8px',
            }}>
              「{deleteConfirm.cluster.name}」
            </div>
            <div style={{
              fontSize: '12px',
              color: 'rgba(255,255,255,0.6)',
              lineHeight: 1.5,
            }}>
              このカテゴリに含まれる <strong style={{ color: '#ffd700' }}>{deleteConfirm.cluster.papers.length}件</strong> の論文が削除されます。
              削除された論文は完全に失われます。
            </div>
          </div>
          
          <div style={{
            display: 'flex',
            gap: '12px',
          }}>
            <button
              onClick={() => setDeleteConfirm(null)}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            >
              キャンセル
            </button>
            <button
              onClick={() => handleDeleteCluster(deleteConfirm.cluster)}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #ff4757, #ff6b6b)',
                border: 'none',
                color: '#fff',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              削除する
            </button>
          </div>
        </div>
      </div>
    );
  };

  // メインのマインドマップキャンバス
  const MindMapCanvas = () => (
    <div
      ref={canvasRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        position: 'fixed',
        top: '60px',
        left: '48px',
        right: 0,
        bottom: '32px',
        background: `
          radial-gradient(ellipse at 30% 20%, rgba(255,215,0,0.03) 0%, transparent 50%),
          radial-gradient(ellipse at 70% 80%, rgba(74,222,128,0.02) 0%, transparent 50%),
          linear-gradient(180deg, #0a0a0f 0%, #0d0d14 50%, #0a0a0f 100%)
        `,
        overflow: 'hidden',
        cursor: isPanning ? 'grabbing' : 'default',
      }}
    >
      {/* CSSアニメーション定義 */}
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.7; transform: scale(1.2); }
          }
          @keyframes shake-cw {
            0%, 100% { transform: translate(-50%, -50%) rotate(-1.5deg) scale(0.9); }
            50% { transform: translate(-50%, -50%) rotate(1.5deg) scale(0.9); }
          }
          @keyframes shake-ccw {
            0%, 100% { transform: translate(-50%, -50%) rotate(1.5deg) scale(0.9); }
            50% { transform: translate(-50%, -50%) rotate(-1.5deg) scale(0.9); }
          }
          @keyframes progress-glow {
            0%, 100% { box-shadow: 0 0 20px rgba(255, 215, 0, 0.3); }
            50% { box-shadow: 0 0 40px rgba(255, 215, 0, 0.6); }
          }
          @keyframes bounce-in {
            0% { transform: scale(0.85); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
          }
        `}
      </style>
      
      {/* パン可能なコンテナ */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        transform: `translate(${mapOffset.x}px, ${mapOffset.y}px) scale(${isHoldingForArrange ? 1 - arrangeProgress * 0.0015 : 1})`,
        transition: isPanning || isHoldingForArrange 
          ? 'none' 
          : isBouncingBack 
            ? 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' 
            : 'transform 0.1s ease-out',
        filter: isHoldingForArrange ? `brightness(${1 - arrangeProgress * 0.002})` : 'none',
      }}>
        {/* 背景グリッド */}
        <svg style={{
          position: 'absolute',
          top: -500,
          left: -500,
          width: 'calc(100% + 1000px)',
          height: 'calc(100% + 1000px)',
          opacity: 0.15,
        }}>
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <circle cx="30" cy="30" r="1" fill="rgba(255,255,255,0.3)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        
        {/* クラスタ間の接続線（静的クラスタ用） */}
        <svg style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}>
          {clusters.map((cluster, i) => 
            clusters.slice(i + 1).map((other, j) => {
              // 同じ親カテゴリの場合のみ線を引く
              const cat1 = cluster.name.split(' > ')[0];
              const cat2 = other.name.split(' > ')[0];
              if (cat1 !== cat2) return null;
              
              // どちらかがドラッグ中ならスキップ（別レイヤーで描画）
              if (draggingCluster?.id === cluster.id || draggingCluster?.id === other.id) {
                return null;
              }
              
              return (
                <line
                  key={`${i}-${j}`}
                  x1={cluster.x}
                  y1={cluster.y}
                  x2={other.x}
                  y2={other.y}
                  stroke="rgba(255,215,0,0.1)"
                  strokeWidth="1"
                  strokeDasharray="4,8"
                />
              );
            })
          )}
        </svg>
        
        {/* クラスタ */}
        {clusters.map(cluster => {
          const isThisDragging = draggingCluster?.id === cluster.id;
          return (
            <Cluster
              key={cluster.id}
              cluster={cluster}
              isHovered={hoveredCluster?.id === cluster.id}
              onHover={setHoveredCluster}
              onLeave={() => {
                if (!selectedPaper) setHoveredCluster(null);
              }}
              isArrangeMode={isArrangeMode}
              isBouncingBack={isBouncingBack}
              shakeDirection={clusterShakeDirections[cluster.id] || 1}
              onDelete={(c) => setDeleteConfirm({ cluster: c })}
              isDragging={isThisDragging}
              dragPosition={isThisDragging ? dragPosition : null}
            />
          );
        })}
        
        {/* 中央のラベル */}
        <div style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50(-50%)',
          textAlign: 'center',
          pointerEvents: 'none',
        }}>
          <div style={{
            fontSize: '24px',
            fontWeight: '800',
            color: 'rgba(255,255,255,0.06)',
            letterSpacing: '4px',
          }}>
            PAPER MIND
          </div>
          <div style={{
            fontSize: '11px',
            color: 'rgba(255,255,255,0.03)',
            marginTop: '4px',
            letterSpacing: '2px',
          }}>
            {papers.length} papers organized
          </div>
        </div>
        
        {/* ドラッグ中の破線（別レイヤーで高頻度更新） */}
        <DragLayer 
          draggingCluster={draggingCluster}
          dragPosition={dragPosition}
          clusters={clusters}
        />
      </div>
      
      {/* パン操作のヒント（初回表示用） */}
      {mapOffset.x === 0 && mapOffset.y === 0 && !isArrangeMode && !isHoldingForArrange && (
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(10px)',
          padding: '8px 16px',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.1)',
          fontSize: '11px',
          color: 'rgba(255,255,255,0.4)',
          pointerEvents: 'none',
        }}>
          🖱️ ホイールクリック+ドラッグ: マップ移動 | ホイール長押し（静止）: 配置換えモード
        </div>
      )}
      
      {/* 配置換えモードへの移行プログレス */}
      {isHoldingForArrange && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
          pointerEvents: 'none',
        }}>
          {/* 円形プログレス */}
          <div style={{
            position: 'relative',
            width: '100px',
            height: '100px',
          }}>
            <svg width="100" height="100" style={{ transform: 'rotate(-90deg)' }}>
              {/* 背景円 */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="6"
              />
              {/* プログレス円 */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="url(#progressGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - arrangeProgress / 100)}`}
                style={{
                  transition: 'stroke-dashoffset 0.1s linear',
                  filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.5))',
                }}
              />
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffd700" />
                  <stop offset="100%" stopColor="#ff8c00" />
                </linearGradient>
              </defs>
            </svg>
            {/* 中央のパーセント表示 */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: '20px',
              fontWeight: '700',
              color: '#ffd700',
              textShadow: '0 0 20px rgba(255, 215, 0, 0.5)',
            }}>
              {Math.round(arrangeProgress)}%
            </div>
          </div>
          
          {/* テキスト */}
          <div style={{
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#ffd700',
              marginBottom: '4px',
            }}>
              配置換えモードに移行中...
            </div>
            <div style={{
              fontSize: '11px',
              color: 'rgba(255,255,255,0.4)',
            }}>
              ホールドを続けてください
            </div>
          </div>
        </div>
      )}
      
      {/* 配置換えモード時のオーバーレイUI */}
      {isArrangeMode && (
        <>
          {/* 上部バナー */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, rgba(255,215,0,0.15), rgba(255,140,0,0.15))',
            backdropFilter: 'blur(20px)',
            padding: '12px 24px',
            borderRadius: '16px',
            border: '1px solid rgba(255,215,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            animation: 'progress-glow 2s ease-in-out infinite',
          }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #ffd700, #ff8c00)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
            }}>
              ✨
            </div>
            <div>
              <div style={{
                fontSize: '14px',
                fontWeight: '700',
                color: '#ffd700',
              }}>
                配置換えモード
              </div>
              <div style={{
                fontSize: '11px',
                color: 'rgba(255,255,255,0.6)',
              }}>
                クラスタをドラッグして移動 | ×で削除 | ESCまたは完了で終了
              </div>
            </div>
            <button
              onClick={exitArrangeMode}
              style={{
                marginLeft: '8px',
                padding: '8px 16px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
              }}
            >
              完了
            </button>
          </div>
          
          {/* 背景のビネット効果 */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'none',
            background: 'radial-gradient(ellipse at center, transparent 30%, rgba(255,215,0,0.03) 100%)',
            border: '2px solid rgba(255,215,0,0.1)',
            borderRadius: '0',
          }} />
        </>
      )}
    </div>
  );

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: '#0a0a0f',
      fontFamily: '"Noto Sans JP", "SF Pro Display", -apple-system, sans-serif',
      overflow: 'hidden',
    }}>
      <Sidebar />
      <Header />
      <MindMapCanvas />
      <PropertyPanel />
      <StatusBar />
      <DeleteConfirmDialog />
    </div>
  );
};

export default PaperManager;
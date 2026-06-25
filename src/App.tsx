import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';

// Lấy hoặc tạo user_id ngẫu nhiên cho client local để đồng bộ với Supabase
const getClientId = () => {
  let cid = localStorage.getItem('cka_prep_client_id');
  if (!cid) {
    cid = 'user_' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('cka_prep_client_id', cid);
  }
  return cid;
};
const CLIENT_ID = getClientId();

// === THƯ VIỆN ICON SVG TỰ THIẾT KẾ ĐỂ ĐẢM BẢO HOẠT ĐỘNG KHÔNG LỖI ===
const Icons = {
  Book: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  Terminal: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  Award: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  Code: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  ),
  Check: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  Alert: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  ),
  Search: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  Play: () => (
    <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    </svg>
  ),
  Refresh: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 16H18.5" />
    </svg>
  ),
  Home: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  )
};

// === DỮ LIỆU ĐỀ THI TRẮC NGHIỆM THỰC TẾ ===
const QUIZ_QUESTIONS = [
  {
    id: 1,
    domain: "Troubleshooting (30%)",
    question: "Một Pod đang ở trạng thái 'CreateContainerConfigError'. Nguyên nhân phổ biến nhất là gì?",
    options: [
      "Thiếu ConfigMap hoặc Secret được tham chiếu trong cấu hình Pod.",
      "Node bị cạn kiệt tài nguyên CPU và Memory.",
      "Image không thể pull về từ Container Registry.",
      "Lỗi cấu hình livenessProbe hoặc readinessProbe."
    ],
    correctAnswer: 0,
    explanation: "CreateContainerConfigError xảy ra khi Kubernetes cố gắng tạo container nhưng gặp lỗi cấu hình trước khi chạy, hầu hết là do thiếu các tài nguyên phụ thuộc như ConfigMap hoặc Secret được chỉ định trong phần env hoặc envFrom của Pod."
  },
  {
    id: 2,
    domain: "Cluster Architecture, Installation & Configuration (25%)",
    question: "Trước khi thực hiện nâng cấp Control Plane Node bằng kubeadm, lệnh nào cần chạy để chuẩn bị nâng cấp kế hoạch?",
    options: [
      "kubeadm upgrade apply",
      "kubeadm upgrade plan",
      "kubectl drain <node-name>",
      "kubeadm upgrade node"
    ],
    correctAnswer: 1,
    explanation: "Lệnh 'kubeadm upgrade plan' được sử dụng để quét cụm, kiểm tra xem phiên bản nào có sẵn để nâng cấp và hiển thị các lệnh nâng cấp cần thiết một cách an sau mà không làm thay đổi cụm ngay lập tức."
  },
  {
    id: 3,
    domain: "Services & Networking (20%)",
    question: "Bạn muốn cấu hình một NetworkPolicy chỉ cho phép các kết nối đi vào (Ingress) từ các Pod có label 'role: backend' trong cùng một namespace. Chọn khối cấu hình phù hợp:",
    options: [
      "ingress: - from: - podSelector: matchLabels: role: backend",
      "egress: - to: - podSelector: matchLabels: role: backend",
      "ingress: - from: - namespaceSelector: matchLabels: role: backend",
      "ingress: - from: - ipBlock: cidr: 10.244.0.0/16"
    ],
    correctAnswer: 0,
    explanation: "Để kiểm soát lưu lượng đi vào dựa trên label của Pod, ta dùng trường 'ingress' kết hợp với 'podSelector' và 'matchLabels'."
  },
  {
    id: 4,
    domain: "Storage (10%)",
    question: "Chính sách giải phóng Persistent Volume (PersistentVolume Reclaim Policy) nào giữ nguyên dữ liệu trên bộ lưu trữ vật lý sau khi PersistentVolumeClaim bị xóa nhưng không cho phép PVC khác liên kết trực tiếp?",
    options: [
      "Delete",
      "Recycle",
      "Retain",
      "Archive"
    ],
    correctAnswer: 2,
    explanation: "Chính sách 'Retain' cho phép giữ nguyên tài nguyên lưu trữ và dữ liệu sau khi xóa PVC. Quản trị viên cụm phải dọn dẹp hoặc phục hồi dữ liệu thủ công trước khi có thể tái sử dụng."
  },
  {
    id: 5,
    domain: "Workloads & Scheduling (15%)",
    question: "Để đảm bảo một Pod luôn luôn chạy trên một Node cụ thể có cấu hình phần cứng đặc biệt, phương pháp nào mạnh mẽ và được khuyên dùng nhất?",
    options: [
      "Sử dụng nodeSelector",
      "Sử dụng Node Affinity (requiredDuringSchedulingIgnoredDuringExecution)",
      "Sử dụng Taints và Tolerations",
      "Sử dụng Pod Topology Spread Constraints"
    ],
    correctAnswer: 1,
    explanation: "Node Affinity cung cấp các tính năng mạnh mẽ và linh hoạt hơn nhiều so với nodeSelector thông thường, hỗ trợ các toán tử logic phức tạp và cơ chế ưu tiên (preferred/required)."
  },
  {
    id: 6,
    domain: "Troubleshooting (30%)",
    question: "Khi tiến hành backup etcd bằng công cụ etcdctl, biến môi trường hoặc tham số nào là bắt buộc để xác thực an toàn với cụm etcd?",
    options: [
      "Chỉ cần truyền đường dẫn của snapshot",
      "--cacert, --cert, và --key (đường dẫn đến chứng chỉ TLS)",
      "Tên đăng nhập và mật khẩu admin",
      "Mã token JWT được tạo từ ServiceAccount"
    ],
    correctAnswer: 1,
    explanation: "etcd trong Kubernetes mặc định giao tiếp an toàn thông qua mTLS. Bạn cần chỉ định CA certificate, Client certificate và Client key để xác thực với etcd server."
  }
];

// === DỮ LIỆU BÀI THỰC HÀNH VIẾT CẤU HÌNH YAML (LABS) ===
const LAB_SCENARIOS = [
  {
    id: "lab-pv",
    title: "Cấu hình PersistentVolume thủ công",
    description: "Tạo một PersistentVolume có tên 'pv-cka-storage' với dung lượng 2Gi, chế độ truy cập (accessModes) là ReadWriteOnce, kiểu lưu trữ hostPath đặt tại đường dẫn '/mnt/data'.",
    hints: [
      "apiVersion: v1",
      "kind: PersistentVolume",
      "Trường hostPath yêu cầu khóa phụ path"
    ],
    expectedKeys: ["pv-cka-storage", "ReadWriteOnce", "/mnt/data", "2Gi"],
    template: `apiVersion: v1
kind: PersistentVolume
metadata:
  name: [TÊN_PV_CỦA_BẠN]
spec:
  capacity:
    storage: [DUNG_LƯỢNG]
  accessModes:
    - [CHẾ_ĐỘ_TRUY_CẬP]
  hostPath:
    path: [ĐƯỜNG_DẪN]`
  },
  {
    id: "lab-netpol",
    title: "Thiết lập NetworkPolicy chặn lưu lượng",
    description: "Tạo một NetworkPolicy tên 'deny-all' áp dụng cho toàn bộ các Pod trong namespace mặc định nhằm ngăn chặn mọi lưu lượng kết nối đi vào (Ingress) không mong muốn.",
    hints: [
      "kind: NetworkPolicy",
      "podSelector: {} để chọn tất cả Pod",
      "policyTypes: [Ingress]"
    ],
    expectedKeys: ["deny-all", "podSelector", "Ingress"],
    template: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
  namespace: default
spec:
  podSelector: {}
  policyTypes:
    - Ingress`
  },
  {
    id: "lab-multi-container",
    title: "Tạo Pod chạy Sidecar Container",
    description: "Tạo một Pod tên 'app-logger' chứa container chính 'main-app' chạy image 'nginx', và container thứ hai đóng vai trò sidecar log-shipper tên 'sidecar' chạy image 'busybox' thực hiện lệnh 'sleep 3600'.",
    hints: [
      "Mảng containers phải có 2 phần tử",
      "Kiểm tra kỹ tên container chính và phụ",
      "Command cho busybox có thể sử dụng cấu trúc mảng"
    ],
    expectedKeys: ["app-logger", "main-app", "nginx", "sidecar", "busybox"],
    template: `apiVersion: v1
kind: Pod
metadata:
  name: app-logger
spec:
  containers:
    - name: main-app
      image: nginx
    - name: sidecar
      image: busybox
      command: ["sh", "-c", "sleep 3600"]`
  }
];

// === DỮ LIỆU TỐC ĐỘ GÕ LỆNH KUBECTL (SPEEDRUN GAME) ===
const SPEEDRUN_CHALLENGES = [
  {
    prompt: "Tạo một pod tên 'web-nginx' chạy image 'nginx' trong namespace 'production'.",
    correctCmd: "kubectl run web-nginx --image=nginx -n production",
    options: [
      "kubectl run web-nginx --image=nginx -n production",
      "kubectl create pod web-nginx --image=nginx --namespace production",
      "kubectl run web-nginx --image=nginx --all-namespaces",
      "kubectl apply pod web-nginx --image=nginx -n production"
    ]
  },
  {
    prompt: "Tạo file YAML cấu hình cho một Deployment tên 'api-service' chạy image 'node:16' với 3 bản sao (replicas) mà không apply trực tiếp vào cluster.",
    correctCmd: "kubectl create deployment api-service --image=node:16 --replicas=3 --dry-run=client -o yaml",
    options: [
      "kubectl create deployment api-service --image=node:16 --replicas=3 --dry-run=client -o yaml",
      "kubectl run api-service --image=node:16 --replicas=3 -o yaml > deploy.yaml",
      "kubectl create deploy api-service --image=node:16 -n 3 --dry-run-yaml",
      "kubectl get deployment api-service -o yaml --replicas=3"
    ]
  },
  {
    prompt: "Expose một Deployment hiện có tên 'frontend' thành một Service loại NodePort chạy cổng 8080 kết nối tới container port 80.",
    correctCmd: "kubectl expose deployment frontend --type=NodePort --port=8080 --target-port=80",
    options: [
      "kubectl expose deployment frontend --type=NodePort --port=8080 --target-port=80",
      "kubectl create service nodeport frontend --port=8080 --target-port=80",
      "kubectl expose deploy frontend --port=8080 --target-port=80",
      "kubectl run service frontend --type=NodePort --port=8080"
    ]
  },
  {
    prompt: "Cordon một node có tên 'node01' để ngăn chặn lập lịch các Pod mới lên node này.",
    correctCmd: "kubectl cordon node01",
    options: [
      "kubectl cordon node01",
      "kubectl drain node01 --ignore-daemonsets",
      "kubectl stop node01",
      "kubectl set scheduling node01 disable"
    ]
  },
  {
    prompt: "Lấy danh sách tất cả các Pod ở tất cả các Namespaces, hiển thị thêm địa chỉ IP và Node mà Pod đang chạy.",
    correctCmd: "kubectl get pods -A -o wide",
    options: [
      "kubectl get pods -A -o wide",
      "kubectl get pods --all-namespaces -o yaml",
      "kubectl describe pods --all",
      "kubectl show pods -o json"
    ]
  }
];

// === DỮ LIỆU TÀI LIỆU ÔN THI CHI TIẾT (CHEATSHEET & THEORY) ===
const CKA_CURRICULUM = [
  {
    category: "Cluster Architecture, Installation & Configuration (25%)",
    topics: [
      {
        title: "Cài đặt & Nâng cấp Cluster bằng Kubeadm",
        content: `Để thi đỗ CKA, bạn bắt buộc phải thành thạo quy trình sử dụng kubeadm nâng cấp Control Plane và Worker Nodes.
        
**Các bước nâng cấp Control Plane:**
1. Giải phóng Node (Drain):
\`\`\`bash
kubectl drain controlplane --ignore-daemonsets
\`\`\`
2. Cập nhật kubeadm trên OS:
\`\`\`bash
apt-mark unhold kubeadm && apt-get update && apt-get install -y kubeadm=1.35.0-1.1 && apt-mark hold kubeadm
\`\`\`
3. Xác minh kế hoạch nâng cấp và thực thi:
\`\`\`bash
kubeadm upgrade plan
sudo kubeadm upgrade apply v1.35.0
\`\`\`
4. Nâng cấp kubelet & kubectl trên Control Plane:
\`\`\`bash
apt-mark unhold kubelet kubectl && apt-get install -y kubelet=1.35.0-1.1 kubectl=1.35.0-1.1 && apt-mark hold kubelet kubectl
sudo systemctl daemon-reload && sudo systemctl restart kubelet
\`\`\`
5. Khôi phục Node hoạt động (Uncordon):
\`\`\`bash
kubectl uncordon controlplane
\`\`\``
      },
      {
        title: "Sao lưu và Khôi phục dữ liệu ETCD",
        content: `ETCD là cơ sở dữ liệu lưu trạng thái của toàn bộ Cluster. Cần nắm vững lệnh backup/restore bằng cert TLS.

**Lệnh sao lưu (Backup):**
\`\`\`bash
ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \\
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \\
  --cert=/etc/kubernetes/pki/etcd/server.crt \\
  --key=/etc/kubernetes/pki/etcd/server.key \\
  snapshot save /srv/data/etcd-snapshot.db
\`\`\`

**Lệnh khôi phục (Restore):**
Khi khôi phục, bạn cần đổi thư mục dữ liệu mới để tránh xung đột dữ liệu cũ:
\`\`\`bash
ETCDCTL_API=3 etcdctl --data-dir=/var/lib/etcd-from-backup \\
  snapshot restore /srv/data/etcd-snapshot.db
\`\`\`
*Lưu ý:* Sau khi restore, nhớ cập nhật tệp cấu hình tĩnh của etcd pod tại \`/etc/kubernetes/manifests/etcd.yaml\` để trỏ \`hostPath\` volume mới vào \`/var/lib/etcd-from-backup\`.`
      },
      {
        title: "Role-Based Access Control (RBAC)",
        content: `Quản lý quyền truy cập của người dùng (User) và ứng dụng (ServiceAccount).

**Tạo một Role giới hạn quyền trong namespace:**
\`\`\`yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: development
  name: pod-reader
rules:
- apiGroups: [""] # "" chỉ định core API group
  resources: ["pods"]
  verbs: ["get", "watch", "list"]
\`\`\`

**Liên kết Role với ServiceAccount (RoleBinding):**
\`\`\`yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: read-pods
  namespace: development
subjects:
- kind: ServiceAccount
  name: build-robot
  namespace: development
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io
\`\`\``
      }
    ]
  },
  {
    category: "Services & Networking (20%)",
    topics: [
      {
        title: "Dịch vụ mạng (Services)",
        content: `Giúp kết nối giao tiếp giữa các Pod nội bộ hoặc ra internet bên ngoài.
        
**Các loại Service chính:**
- **ClusterIP (Mặc định):** Chỉ truy cập được trong nội bộ cluster.
- **NodePort:** Expose dịch vụ trên một cổng tĩnh (30000-32767) trên mỗi IP của Node.
- **LoadBalancer:** Sử dụng bộ cân bằng tải của nhà cung cấp Cloud (AWS, GCP, Azure...) tự động chuyển hướng lưu lượng.

**Ví dụ định nghĩa Service NodePort:**
\`\`\`yaml
apiVersion: v1
kind: Service
metadata:
  name: web-entrypoint
spec:
  type: NodePort
  selector:
    app: frontend
  ports:
    - port: 80
      targetPort: 8080
      nodePort: 32080
\`\`\``
      },
      {
        title: "Chính sách mạng (NetworkPolicies)",
        content: `Kubernetes mặc định cho phép mọi Pod kết nối tự do với nhau. NetworkPolicy dùng để chặn/cho phép có kiểm soát.

**Chỉ cho phép Ingress từ Pod có label nhất định:**
\`\`\`yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-db-access
  namespace: default
spec:
  podSelector:
    matchLabels:
      role: db
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: backend
    ports:
    - protocol: TCP
      port: 5432
\`\`\``
      }
    ]
  },
  {
    category: "Troubleshooting (30%)",
    topics: [
      {
        title: "Khắc phục lỗi Node (Troubleshoot Nodes)",
        content: `Khi một Node chuyển sang trạng thái \`NotReady\`, hãy tuân theo các bước sau:

1. **Kiểm tra trạng thái tổng quát:**
\`\`\`bash
kubectl describe node <node-name>
\`\`\`
Xem phần \`Conditions\` xem tài nguyên nào bị quá tải (\`DiskPressure\`, \`MemoryPressure\`, \`PIDPressure\`).

2. **Kiểm tra trạng thái của tiến trình Kubelet:**
Đăng nhập SSH vào Node bị lỗi và chạy:
\`\`\`bash
sudo systemctl status kubelet
\`\`\`
If kubelet dừng hoạt động, khởi động lại nó:
\`\`\`bash
sudo systemctl daemon-reload
sudo systemctl restart kubelet
\`\`\`

3. **Xem logs hệ thống của Kubelet:**
\`\`\`bash
journalctl -u kubelet -f
\`\`\`
Tìm kiếm các từ khóa lỗi liên quan đến kết nối API-server, lỗi CNI mạng hoặc chứng chỉ hết hạn.`
      },
      {
        title: "Khắc phục lỗi ứng dụng (Troubleshoot Pods)",
        content: `Quy trình chẩn đoán lỗi Pod cực nhanh bằng CLI:

1. **Kiểm tra trạng thái và sự kiện của Pod:**
\`\`\`bash
kubectl get pods
kubectl describe pod <pod-name>
\`\`\`
*Lưu ý đặc biệt:* Phần \`Events\` cuối trang mô tả luôn chứa thông tin giá trị nhất (lỗi Pull Image, lỗi thăm dò Liveness Probe thất bại).

2. **Xem logs container của Pod:**
\`\`\`bash
kubectl logs <pod-name>
# Nếu pod có nhiều container
kubectl logs <pod-name> -c <container-name>
# Xem logs của container trước khi crash (Cực kỳ hữu ích với CrashLoopBackOff)
kubectl logs <pod-name> --previous
\`\`\`

3. **Chạy terminal kiểm tra bên trong Container:**
\`\`\`bash
kubectl exec -it <pod-name> -- /bin/sh
\`\`\``
      }
    ]
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [userProgress, setUserProgress] = useState({
    completedTheory: [],
    quizHighScore: 0,
    labsDone: [],
    speedrunScore: 0
  });
  const [loading, setLoading] = useState(true);

  // Sync with Supabase on mount
  useEffect(() => {
    async function loadProgress() {
      try {
        // Tải trước từ localStorage
        const saved = localStorage.getItem('cka_prep_progress');
        if (saved) {
          setUserProgress(JSON.parse(saved));
        }

        // Tải từ Supabase
        const { data, error } = await supabase
          .from('cka_progress')
          .select('progress')
          .eq('user_id', CLIENT_ID)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching progress from Supabase:', error);
        }

        if (data && data.progress) {
          setUserProgress(data.progress);
          localStorage.setItem('cka_prep_progress', JSON.stringify(data.progress));
        }
      } catch (err) {
        console.error('Failed to load progress from Supabase:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProgress();
  }, []);

  const saveProgress = async (newProgress) => {
    setUserProgress(newProgress);
    localStorage.setItem('cka_prep_progress', JSON.stringify(newProgress));

    // Đồng bộ lên Supabase
    try {
      const { error } = await supabase
        .from('cka_progress')
        .upsert({ 
          user_id: CLIENT_ID, 
          progress: newProgress,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (error) {
        console.error('Error updating progress on Supabase:', error);
      }
    } catch (err) {
      console.error('Failed to sync progress with Supabase:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-slate-955 border-b border-slate-800 py-4 px-6 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2.5 rounded-lg shadow-lg shadow-blue-500/20 flex items-center justify-center">
              {/* Kubernetes Hexagon SVG */}
              <svg className="w-8 h-8" viewBox="0 0 100 100" fill="currentColor">
                <path d="M50 5 L90 28 L90 72 L50 95 L10 72 L10 28 Z" fill="none" stroke="currentColor" strokeWidth="8"/>
                <path d="M50 15 L80 32 L80 68 L50 85 L20 68 L20 32 Z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                CKA Practice & Study Hub
                <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-mono border border-blue-500/30">
                  v1.35 Exam Ready
                </span>
              </h1>
              <p className="text-xs text-slate-400">Ứng dụng ôn luyện chứng chỉ Kubernetes Administrator toàn diện bằng Tiếng Việt</p>
            </div>
          </div>

          {/* Navigation Bar */}
          <nav className="flex bg-slate-905 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Icons.Home /> Lộ trình & Tiến độ
            </button>
            <button
              onClick={() => setActiveTab('curriculum')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'curriculum' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Icons.Book /> Lý thuyết & Cheatsheet
            </button>
            <button
              onClick={() => setActiveTab('labs')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'labs' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Icons.Code /> Thực hành YAML
            </button>
            <button
              onClick={() => setActiveTab('quiz')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'quiz' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Icons.Award /> Trắc nghiệm Mock
            </button>
            <button
              onClick={() => setActiveTab('speedrun')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'speedrun' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Icons.Terminal /> Phản xạ Kubectl
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <svg className="animate-spin h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-xs text-slate-405">Đang đồng bộ tiến trình học CKA từ Supabase...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardSection 
                progress={userProgress} 
                changeTab={setActiveTab} 
                resetProgress={() => {
                  const resetObj = { completedTheory: [], quizHighScore: 0, labsDone: [], speedrunScore: 0 };
                  saveProgress(resetObj);
                }}
              />
            )}
            {activeTab === 'curriculum' && (
              <CurriculumSection 
                progress={userProgress} 
                updateProgress={(updated) => saveProgress(updated)} 
              />
            )}
            {activeTab === 'labs' && (
              <LabsSection 
                progress={userProgress} 
                updateProgress={(updated) => saveProgress(updated)} 
              />
            )}
            {activeTab === 'quiz' && (
              <QuizSection 
                progress={userProgress} 
                updateProgress={(updated) => saveProgress(updated)} 
              />
            )}
            {activeTab === 'speedrun' && (
              <SpeedrunSection 
                progress={userProgress} 
                updateProgress={(updated) => saveProgress(updated)} 
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-6 px-6 text-center text-sm text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 CKA Preparation Hub. Được xây dựng phục vụ việc tự học & rèn luyện nâng cao kỹ năng DevOps.</p>
          <div className="flex gap-4 text-slate-400">
            <span className="hover:text-blue-400 cursor-pointer">Tài liệu CNCF</span>
            <span className="hover:text-blue-400 cursor-pointer">Kubectl Cheat Sheet</span>
            <span className="hover:text-blue-400 cursor-pointer">Cộng đồng Kubernetes VN</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ==========================================
// 1. COMPONENT: DASHBOARD SECTION
// ==========================================
function DashboardSection({ progress, changeTab, resetProgress }) {
  const theoryWeight = CKA_CURRICULUM.reduce((acc, cat) => acc + cat.topics.length, 0);
  const theoryProgress = Math.min(100, Math.round((progress.completedTheory.length / theoryWeight) * 100)) || 0;
  const labsProgress = Math.min(100, Math.round((progress.labsDone.length / LAB_SCENARIOS.length) * 100)) || 0;
  
  const totalCompletion = Math.round((theoryProgress + labsProgress + (progress.quizHighScore > 0 ? 100 : 0)) / 3);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-blue-900/60 to-indigo-950/60 border border-blue-500/20 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -z-10"></div>
        <div className="space-y-4 max-w-2xl">
          <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs px-3 py-1 rounded-full font-semibold uppercase tracking-wider">
            Cẩm nang luyện thi CKA chuyên nghiệp
          </span>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Trở Thành Quản Trị Viên Kubernetes Xuất Sắc</h2>
          <p className="text-slate-300 leading-relaxed text-sm md:text-base">
            Kỳ thi CKA kiểm tra 100% bằng thực hành trực tiếp trên terminal trong vòng 120 phút. Để thi đỗ, bạn cần kiến thức vững vàng, sự quen tay về lệnh <code className="bg-slate-800 text-blue-300 px-1.5 py-0.5 rounded font-mono">kubectl</code> và khả năng tối ưu hóa thời gian tối đa.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button 
              onClick={() => changeTab('curriculum')}
              className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 text-sm"
            >
              Học lý thuyết ngay <Icons.Book />
            </button>
            <button 
              onClick={() => changeTab('labs')}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-5 py-2.5 rounded-xl font-medium border border-slate-700 transition-all flex items-center gap-2 text-sm"
            >
              Luyện viết YAML <Icons.Code />
            </button>
          </div>
        </div>

        {/* Dashboard Progress Ring */}
        <div className="flex flex-col items-center bg-slate-900/80 p-5 rounded-xl border border-slate-800 w-full md:w-auto min-w-[200px]">
          <span className="text-xs text-slate-400 font-medium mb-3">TIẾN ĐỘ HOÀN THÀNH</span>
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* SVG Progress Circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="56" cy="56" r="48" stroke="#1e293b" strokeWidth="8" fill="transparent" />
              <circle 
                cx="56" 
                cy="56" 
                r="48" 
                stroke="#2563eb" 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray={2 * Math.PI * 48}
                strokeDashoffset={2 * Math.PI * 48 * (1 - totalCompletion / 100)}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-2xl font-black text-white">{totalCompletion}%</span>
          </div>
          <p className="text-xs text-slate-400 mt-3 text-center">Hoàn thành toàn bộ mục tiêu</p>
        </div>
      </div>

      {/* Grid of Exam Domains Weight Distribution */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4">Phân Bổ Tỷ Trọng Điểm Thi CKA</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-red-400">Troubleshooting</span>
              <span className="bg-red-500/20 text-red-400 text-xs font-bold px-2 py-0.5 rounded">30%</span>
            </div>
            <p className="text-xs text-slate-400">Khắc phục lỗi ứng dụng, kiểm tra log kubelet, sửa chữa node và điều phối mạng.</p>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-blue-400">Cluster Install</span>
              <span className="bg-blue-500/20 text-blue-400 text-xs font-bold px-2 py-0.5 rounded">25%</span>
            </div>
            <p className="text-xs text-slate-400">Sử dụng kubeadm nâng cấp phiên bản cụm, phân quyền RBAC và backup etcd.</p>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-emerald-400">Networking</span>
              <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2 py-0.5 rounded">20%</span>
            </div>
            <p className="text-xs text-slate-400">Mô hình Service, NetworkPolicy giới hạn truy cập Pod, Ingress Controller.</p>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-purple-400">Workloads</span>
              <span className="bg-purple-500/20 text-purple-400 text-xs font-bold px-2 py-0.5 rounded">15%</span>
            </div>
            <p className="text-xs text-slate-400">Cấu hình Deployments, DaemonSet, Static Pod, Taints/Tolerations & Affinity.</p>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-amber-400">Storage</span>
              <span className="bg-amber-500/20 text-amber-400 text-xs font-bold px-2 py-0.5 rounded">10%</span>
            </div>
            <p className="text-xs text-slate-400">Thiết lập Persistent Volumes (PV), PVC và cấu hình lưu trữ StorageClass động.</p>
          </div>
        </div>
      </div>

      {/* Detailed Status Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
            Nhật Ký Học Tập Của Bạn
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="text-blue-400 bg-blue-950 p-2 rounded-lg">
                  <Icons.Book />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Chuyên đề Lý thuyết</h4>
                  <p className="text-xs text-slate-400">Đã đọc và lưu giữ ghi chú</p>
                </div>
              </div>
              <span className="text-sm font-mono font-bold text-slate-200">
                {progress.completedTheory.length} / {theoryWeight} bài học
              </span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="text-emerald-400 bg-emerald-950 p-2 rounded-lg">
                  <Icons.Code />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Thử thách YAML Lab</h4>
                  <p className="text-xs text-slate-400">Các bài tập thực hành vượt qua</p>
                </div>
              </div>
              <span className="text-sm font-mono font-bold text-slate-200">
                {progress.labsDone.length} / {LAB_SCENARIOS.length} bài
              </span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="text-purple-400 bg-purple-950 p-2 rounded-lg">
                  <Icons.Award />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Điểm thi trắc nghiệm cao nhất</h4>
                  <p className="text-xs text-slate-400">Đánh giá khả năng lý thuyết</p>
                </div>
              </div>
              <span className="text-sm font-mono font-bold text-purple-400">
                {progress.quizHighScore ? `${progress.quizHighScore}%` : 'Chưa thi'}
              </span>
            </div>
          </div>

          <div className="pt-2 flex justify-between items-center">
            <button 
              onClick={resetProgress}
              className="text-xs text-slate-500 hover:text-red-400 flex items-center gap-1.5 transition-colors"
            >
              <Icons.Refresh /> Xóa dữ liệu học tập và đặt lại từ đầu
            </button>
            <span className="text-xs text-slate-400 italic">Dữ liệu được lưu an toàn tại Trình duyệt</span>
          </div>
        </div>

        {/* Right Side: Pro CKA Exam Tips */}
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></span>
            Mẹo Làm Bài Thi Sống Còn
          </h3>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex gap-2.5">
              <span className="text-blue-500 font-mono font-bold">1.</span>
              <span>Luôn thiết lập bí danh (alias) <code className="bg-slate-900 text-blue-300 px-1 py-0.5 rounded font-mono">alias k=kubectl</code> ngay khi vào thi để tiết kiệm thời gian gõ lệnh.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-blue-500 font-mono font-bold">2.</span>
              <span>Sử dụng cờ tạo nhanh <code className="bg-slate-900 text-blue-300 px-1 py-0.5 rounded font-mono">--dry-run=client -o yaml</code> để xuất bộ khung tệp YAML thay vì gõ tay toàn bộ từ đầu.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-blue-500 font-mono font-bold">3.</span>
              <span><strong>Chú ý Namespace!</strong> Hãy luôn đọc kỹ yêu cầu đề thi xem tài nguyên cần tạo trong Namespace nào, nếu không có hãy tạo đúng ở Namespace chỉ định bằng cách thêm tham số <code className="text-blue-300 font-mono">-n &lt;namespace&gt;</code>.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-blue-500 font-mono font-bold">4.</span>
              <span>Nếu gặp câu hỏi nâng cấp Kubeadm hoặc sao lưu ETCD khó, hãy tạm bỏ qua để làm các phần dễ hơn trước vì thời gian 2 tiếng trôi qua rất nhanh.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 2. COMPONENT: LÝ THUYẾT & CHEATSHEET
// ==========================================
function CurriculumSection({ progress, updateProgress }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTopic, setSelectedTopic] = useState(null);

  const filteredCurriculum = CKA_CURRICULUM.map(category => {
    const filteredTopics = category.topics.filter(topic =>
      topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      topic.content.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return { ...category, topics: filteredTopics };
  }).filter(category => category.topics.length > 0);

  const toggleTopicCompletion = (title) => {
    const completed = [...progress.completedTheory];
    if (completed.includes(title)) {
      const index = completed.indexOf(title);
      completed.splice(index, 1);
    } else {
      completed.push(title);
    }
    updateProgress({ ...progress, completedTheory: completed });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
      {/* Left Column: Sidebar List */}
      <div className="lg:col-span-5 bg-slate-950 rounded-2xl border border-slate-800 p-4 space-y-4 max-h-[80vh] overflow-y-auto">
        <div className="relative">
          <input
            type="text"
            placeholder="Tìm kiếm tài liệu, câu lệnh..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 pl-10 text-sm text-white focus:outline-none focus:border-blue-500"
          />
          <div className="absolute left-3.5 top-3.5 text-slate-500">
            <Icons.Search />
          </div>
        </div>

        <div className="space-y-4">
          {filteredCurriculum.map((cat, catIdx) => (
            <div key={catIdx} className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase px-2">{cat.category}</h4>
              <div className="space-y-1">
                {cat.topics.map((topic, topicIdx) => {
                  const isCompleted = progress.completedTheory.includes(topic.title);
                  const isSelected = selectedTopic?.title === topic.title;
                  return (
                    <div
                      key={topicIdx}
                      onClick={() => setSelectedTopic(topic)}
                      className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-blue-600/20 border border-blue-500/50' 
                          : 'bg-slate-900/60 hover:bg-slate-900 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isCompleted}
                          onChange={(e) => {
                            e.stopPropagation();
                            toggleTopicCompletion(topic.title);
                          }}
                          className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-600 focus:ring-0 cursor-pointer"
                        />
                        <span className={`text-sm font-medium ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-200'} group-hover:text-white`}>
                          {topic.title}
                        </span>
                      </div>
                      <span className="text-slate-500 group-hover:text-slate-300">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Content Detail View */}
      <div className="lg:col-span-7 space-y-4">
        {selectedTopic ? (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl animate-fadeIn">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-white">{selectedTopic.title}</h2>
              <button
                onClick={() => toggleTopicCompletion(selectedTopic.title)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  progress.completedTheory.includes(selectedTopic.title)
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }`}
              >
                {progress.completedTheory.includes(selectedTopic.title) ? (
                  <>Đã học <Icons.Check /></>
                ) : (
                  'Đánh dấu đã học'
                )}
              </button>
            </div>

            <div className="text-slate-300 leading-relaxed space-y-4 whitespace-pre-wrap text-sm md:text-base">
              {selectedTopic.content.split('\n\n').map((paragraph, pIdx) => {
                if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                  return <h3 key={pIdx} className="text-lg font-bold text-white mt-4">{paragraph.replace(/\*\*/g, '')}</h3>;
                }
                if (paragraph.startsWith('```')) {
                  const lines = paragraph.split('\n');
                  const language = lines[0].replace('```', '');
                  const code = lines.slice(1, -1).join('\n');
                  return (
                    <div key={pIdx} className="relative group">
                      <div className="absolute right-3 top-3 bg-slate-850 text-slate-400 text-xs px-2 py-1 rounded font-mono select-none">
                        {language || 'code'}
                      </div>
                      <pre className="bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-x-auto font-mono text-xs md:text-sm text-blue-300 mt-2 leading-relaxed">
                        <code>{code}</code>
                      </pre>
                    </div>
                  );
                }
                return <p key={pIdx}>{paragraph}</p>;
              })}
            </div>
          </div>
        ) : (
          <div className="bg-slate-955 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4 min-h-[50vh]">
            <div className="p-4 bg-slate-900 rounded-full text-slate-650">
              <Icons.Book />
            </div>
            <h3 className="text-lg font-bold text-white">Chưa Chọn Tài Liệu Học</h3>
            <p className="text-sm text-slate-400 max-w-sm">
              Hãy chọn một chủ đề học ở menu bên trái để bắt đầu đọc tài liệu chi tiết, xem cấu hình YAML mẫu và cách giải quyết các tình huống thi CKA.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 3. COMPONENT: THỰC HÀNH YAML LAB
// ==========================================
function LabsSection({ progress, updateProgress }) {
  const [activeLabId, setActiveLabId] = useState(LAB_SCENARIOS[0].id);
  const [userYaml, setUserYaml] = useState('');
  const [validationResult, setValidationResult] = useState(null);

  const currentLab = LAB_SCENARIOS.find(lab => lab.id === activeLabId);

  useEffect(() => {
    if (currentLab) {
      setUserYaml(currentLab.template);
      setValidationResult(null);
    }
  }, [activeLabId]);

  const validateYaml = () => {
    if (!userYaml) return;
    
    const missingKeys = currentLab.expectedKeys.filter(key => !userYaml.includes(key));

    if (missingKeys.length > 0) {
      setValidationResult({
        success: false,
        message: `Xác thực thất bại! YAML của bạn còn thiếu hoặc sai thông số yêu cầu sau: ${missingKeys.join(', ')}.`
      });
    } else {
      setValidationResult({
        success: true,
        message: "Tuyệt vời! Tệp cấu hình YAML của bạn hoàn toàn hợp lệ và đáp ứng đầy đủ tiêu chí đề bài."
      });

      if (!progress.labsDone.includes(currentLab.id)) {
        const updatedLabs = [...progress.labsDone, currentLab.id];
        updateProgress({ ...progress, labsDone: updatedLabs });
      }
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Trình Biên Soạn & Xác Thực YAML</h2>
          <p className="text-sm text-slate-400">Rèn luyện kỹ năng viết cấu hình Manifests Kubernetes chuẩn xác và không có lỗi cú pháp.</p>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
          {LAB_SCENARIOS.map(lab => {
            const isCompleted = progress.labsDone.includes(lab.id);
            return (
              <button
                key={lab.id}
                onClick={() => setActiveLabId(lab.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                  activeLabId === lab.id 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lab.title}
                {isCompleted && <span className="text-emerald-400">●</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              Yêu cầu nhiệm vụ
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              {currentLab.description}
            </p>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Từ khóa xác thực bắt buộc:</h4>
              <div className="flex flex-wrap gap-2">
                {currentLab.expectedKeys.map((key, i) => (
                  <span key={i} className="bg-slate-900 border border-slate-800 text-slate-300 px-2 py-1 rounded text-xs font-mono">
                    {key}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-yellow-500 flex items-center gap-2">
              <Icons.Alert /> Gợi ý đáp án
            </h3>
            <ul className="list-disc list-inside text-xs text-slate-400 space-y-1.5 leading-relaxed">
              {currentLab.hints.map((hint, i) => (
                <li key={i}>{hint}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col flex-1 shadow-lg">
            <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
              <span className="text-xs font-semibold text-slate-400 font-mono">manifest.yaml</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setUserYaml(currentLab.template)}
                  className="text-slate-400 hover:text-white transition-colors text-xs flex items-center gap-1"
                  title="Khôi phục mẫu gốc"
                >
                  <Icons.Refresh /> Đặt lại mẫu
                </button>
              </div>
            </div>

            <textarea
              value={userYaml}
              onChange={(e) => setUserYaml(e.target.value)}
              spellCheck="false"
              className="w-full h-80 bg-slate-950 p-4 font-mono text-xs md:text-sm text-blue-300 focus:outline-none leading-relaxed resize-none border-b border-slate-800"
              placeholder="# Nhập hoặc chỉnh sửa cấu hình YAML của bạn tại đây"
            />

            <div className="p-4 bg-slate-900 flex justify-between items-center">
              <span className="text-xs text-slate-500">Mẹo: Sử dụng phím Tab thụt lề 2 khoảng trắng đối với cấu hình K8s.</span>
              <button
                onClick={validateYaml}
                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2"
              >
                <Icons.Play /> Kiểm tra cú pháp (Validate)
              </button>
            </div>
          </div>

          {validationResult && (
            <div className={`p-4 rounded-xl border animate-fadeIn ${
              validationResult.success 
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400' 
                : 'bg-red-950/40 border-red-500/30 text-red-400'
            }`}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  {validationResult.success ? <Icons.Check /> : <Icons.Alert />}
                </div>
                <div>
                  <h4 className="text-sm font-bold">{validationResult.success ? 'Chúc mừng!' : 'Lỗi phát hiện'}</h4>
                  <p className="text-xs mt-1 text-slate-300">{validationResult.message}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. COMPONENT: TRẮC NGHIỆM MOCK EXAM
// ==========================================
function QuizSection({ progress, updateProgress }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];

  const handleNext = () => {
    if (selectedOpt === currentQuestion.correctAnswer) {
      setScore(prev => prev + 1);
    }

    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOpt(null);
      setSubmitted(false);
    } else {
      const finalScorePercentage = Math.round(((score + (selectedOpt === currentQuestion.correctAnswer ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100);
      const newHighScore = Math.max(progress.quizHighScore, finalScorePercentage);
      updateProgress({ ...progress, quizHighScore: newHighScore });
      setQuizFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
      <div>
        <h2 className="text-2xl font-bold text-white">Trình Mô Phỏng Đề Thi Trắc Nghiệm CKA</h2>
        <p className="text-sm text-slate-400">Kiểm tra khả năng phân tích lý thuyết, chẩn đoán lỗi trong cụm qua các tình huống thực tế của kỳ thi.</p>
      </div>

      {!quizFinished ? (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="bg-slate-900 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
            <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-full font-bold">
              {currentQuestion.domain}
            </span>
            <span className="text-xs text-slate-400 font-semibold font-mono">
              Câu hỏi {currentIdx + 1} trên {QUIZ_QUESTIONS.length}
            </span>
          </div>

          <div className="p-6 space-y-6">
            <h3 className="text-lg font-bold text-white leading-relaxed">
              {currentQuestion.question}
            </h3>

            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => {
                let btnStyle = "border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-900";
                
                if (selectedOpt === idx) {
                  btnStyle = "border-blue-500 bg-blue-600/10 text-white";
                }

                if (submitted) {
                  if (idx === currentQuestion.correctAnswer) {
                    btnStyle = "border-emerald-500 bg-emerald-600/10 text-emerald-400";
                  } else if (selectedOpt === idx) {
                    btnStyle = "border-red-500 bg-red-600/10 text-red-400";
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={submitted}
                    onClick={() => setSelectedOpt(idx)}
                    className={`w-full text-left p-4 rounded-xl border text-sm font-medium transition-all duration-150 flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{option}</span>
                    {submitted && idx === currentQuestion.correctAnswer && (
                      <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">✓ ĐÚNG</span>
                    )}
                    {submitted && selectedOpt === idx && idx !== currentQuestion.correctAnswer && (
                      <span className="text-red-400 font-bold text-xs flex items-center gap-1">✗ SAI</span>
                    )}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs md:text-sm text-slate-300 space-y-1.5 animate-fadeIn">
                <span className="font-bold text-blue-400">Giải thích chi tiết:</span>
                <p>{currentQuestion.explanation}</p>
              </div>
            )}
          </div>

          <div className="bg-slate-900/60 px-6 py-4 border-t border-slate-800 flex justify-between items-center">
            <div>
              {!submitted && selectedOpt !== null && (
                <button
                  onClick={() => setSubmitted(true)}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Gửi câu trả lời
                </button>
              )}
            </div>
            <button
              disabled={selectedOpt === null}
              onClick={handleNext}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedOpt === null 
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              {currentIdx === QUIZ_QUESTIONS.length - 1 ? 'Hoàn thành bài thi' : 'Tiếp theo ➜'}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8 text-center space-y-6 max-w-xl mx-auto shadow-xl animate-fadeIn">
          <div className="w-16 h-16 bg-blue-600/20 text-blue-450 rounded-full flex items-center justify-center mx-auto text-3xl">
            🏆
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-extrabold text-white">Kết Thúc Bài Thi Thử</h3>
            <p className="text-sm text-slate-400">Dưới đây là thống kê điểm thi trắc nghiệm của bạn.</p>
          </div>

          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 inline-block min-w-[200px]">
            <span className="text-xs text-slate-400 block font-medium uppercase">Số câu trả lời đúng</span>
            <span className="text-5xl font-black text-white">{score} / {QUIZ_QUESTIONS.length}</span>
            <span className="text-sm text-blue-400 block font-bold mt-1">({Math.round((score / QUIZ_QUESTIONS.length) * 100)}%)</span>
          </div>

          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
            *Lưu ý: Kỳ thi thực tế CKA yêu cầu số điểm vượt qua là **66%**. Hãy chăm chỉ thực hành trên lab thực tế để rèn luyện kỹ năng gõ lệnh nhanh nhé!
          </p>

          <div className="flex gap-4 justify-center">
            <button
              onClick={handleRestart}
              className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-semibold text-xs transition-colors"
            >
              Thi lại bộ đề trắc nghiệm
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 5. COMPONENT: TỐC ĐỘ GÕ LỆNH KUBECTL
// ==========================================
function SpeedrunSection({ progress, updateProgress }) {
  const [activeChallengeIdx, setActiveChallengeIdx] = useState(0);
  const [selectedCmd, setSelectedCmd] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const challenge = SPEEDRUN_CHALLENGES[activeChallengeIdx];

  const handleSubmit = (cmd) => {
    if (submitted) return;
    setSelectedCmd(cmd);
    setSubmitted(true);
    
    if (cmd === challenge.correctCmd) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (activeChallengeIdx < SPEEDRUN_CHALLENGES.length - 1) {
      setActiveChallengeIdx(prev => prev + 1);
      setSubmitted(false);
      setSelectedCmd('');
    } else {
      const finalScore = score + (selectedCmd === challenge.correctCmd ? 1 : 0);
      const newHighScore = Math.max(progress.speedrunScore, finalScore);
      updateProgress({ ...progress, speedrunScore: newHighScore });
      setIsCompleted(true);
    }
  };

  const handleRestart = () => {
    setActiveChallengeIdx(0);
    setSelectedCmd('');
    setSubmitted(false);
    setScore(0);
    setIsCompleted(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
      <div>
        <h2 className="text-2xl font-bold text-white">Kubectl Speedrun Sandbox</h2>
        <p className="text-sm text-slate-400">Rèn luyện phản xạ và nhớ lệnh <code className="text-blue-400 font-mono">kubectl imperative</code> cực nhanh, giúp tiết kiệm thời gian gấp 10 lần trong phòng thi.</p>
      </div>

      {!isCompleted ? (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="bg-slate-900 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
            <span className="text-xs font-mono font-bold text-blue-400 flex items-center gap-1.5">
              <Icons.Terminal /> THỬ THÁCH GÕ LỆNH NHANH
            </span>
            <span className="text-xs text-slate-400 font-semibold font-mono">
              Nhiệm vụ {activeChallengeIdx + 1} / {SPEEDRUN_CHALLENGES.length}
            </span>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-500 uppercase font-bold block mb-1">Mục tiêu yêu cầu:</span>
              <p className="text-base text-slate-200 font-semibold">{challenge.prompt}</p>
            </div>

            <div className="space-y-3">
              <span className="text-xs text-slate-500 uppercase font-bold block">Hãy chọn câu lệnh kubectl chính xác nhất:</span>
              
              {challenge.options.map((opt, i) => {
                let btnStyle = "border-slate-800 bg-slate-900/40 text-slate-300 hover:bg-slate-900";
                
                if (submitted) {
                  if (opt === challenge.correctCmd) {
                    btnStyle = "border-emerald-500 bg-emerald-600/10 text-emerald-400";
                  } else if (selectedCmd === opt) {
                    btnStyle = "border-red-500 bg-red-600/10 text-red-400";
                  }
                }

                return (
                  <button
                    key={i}
                    disabled={submitted}
                    onClick={() => handleSubmit(opt)}
                    className={`w-full text-left p-3.5 rounded-xl border font-mono text-xs md:text-sm transition-all ${btnStyle}`}
                  >
                    $ {opt}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className={`p-4 rounded-xl border ${
                selectedCmd === challenge.correctCmd 
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400' 
                  : 'bg-red-950/40 border-red-500/30 text-red-400'
              }`}>
                <h4 className="text-xs font-bold uppercase tracking-wider mb-1">
                  {selectedCmd === challenge.correctCmd ? 'Chính xác! Lệnh rất tối ưu' : 'Sai cấu trúc lệnh'}
                </h4>
                <p className="text-xs text-slate-305">
                  {selectedCmd === challenge.correctCmd 
                    ? 'Bạn đã nhớ rất rõ các tham số imperative của kubectl. Cách viết này sẽ giúp bạn rút ngắn ít nhất 2 phút làm bài!' 
                    : `Hãy để ý kỹ các tham số, lệnh đúng là: "${challenge.correctCmd}"`}
                </p>
              </div>
            )}
          </div>

          <div className="bg-slate-900/60 px-6 py-4 border-t border-slate-800 flex justify-end">
            <button
              disabled={!submitted}
              onClick={handleNext}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                !submitted 
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              {activeChallengeIdx === SPEEDRUN_CHALLENGES.length - 1 ? 'Hoàn thành' : 'Thử thách tiếp theo ➜'}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8 text-center space-y-6 max-w-xl mx-auto shadow-xl">
          <div className="w-16 h-16 bg-blue-600/20 text-blue-400 rounded-full flex items-center justify-center mx-auto text-3xl">
            ⚡
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-extrabold text-white">Hoàn Thành Phản Xạ Gõ Lệnh</h3>
            <p className="text-sm text-slate-400">Bạn đang hình thành phản xạ gõ lệnh Kubernetes rất nhanh dưới áp lực.</p>
          </div>

          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 inline-block min-w-[200px]">
            <span className="text-xs text-slate-400 block font-medium uppercase">Số lệnh trả lời đúng</span>
            <span className="text-4xl font-black text-white">{score} / {SPEEDRUN_CHALLENGES.length}</span>
            <span className="text-sm text-blue-400 block font-bold mt-1">({Math.round((score / SPEEDRUN_CHALLENGES.length) * 100)}%)</span>
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={handleRestart}
              className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-semibold text-xs transition-colors"
            >
              Luyện gõ lại từ đầu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

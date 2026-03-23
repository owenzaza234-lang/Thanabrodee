import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import { Product, Category } from "../types";

// Mutable local data for Offline/Demo mode
let localProducts: Product[] = [
  {
    id: '1',
    name: 'กาแฟดำ',
    price: 110,
    category: Category.COFFEE,
    image: 'https://images.unsplash.com/photo-1494314671902-399b18174975?auto=format&fit=crop&q=80&w=600',
    description: 'มีรสขมจากธรรมชาติ ได้สุขภาพ',
    status: 'In Stock'
  },
  {
    id: '2',
    name: 'อัฟโฟกาโต',
    price: 135,
    category: Category.COFFEE,
    image: 'https://images.unsplash.com/photo-1593011317765-65a882d92942?auto=format&fit=crop&q=80&w=600',
    description: 'เป็นกาแฟกึ่งของหวาน',
    status: 'In Stock'
  },
  {
    id: '3',
    name: 'มอคค่า',
    price: 104,
    category: Category.COFFEE,
    image: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&q=80&w=600',
    description: 'กาแฟผสมช็อกโกแลต'
  },
  {
    id: '4',
    name: 'คาปูชิโน',
    price: 115,
    category: Category.COFFEE,
    image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&q=80&w=600',
    description: 'คล้ายลาเต้ แต่ฟองนมหนานุ่มกว่า'
  },
  {
    id: '5',
    name: 'เอสเพรสโซ',
    price: 102,
    category: Category.COFFEE,
    image: 'https://images.unsplash.com/photo-1610889556285-a7a524e27750?auto=format&fit=crop&q=80&w=600',
    description: 'กาแฟช็อตเข้มข้น 1 ช็อตถ้วน'
  },
  {
    id: '6',
    name: 'แฟลตไวท์',
    price: 129,
    category: Category.COFFEE,
    image: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&q=80&w=600',
    description: 'กาแฟนมสไตล์ออสเตรเลีย/นิวซีแลนด์'
  },
  {
    id: '7',
    name: 'คาราเมล มัคคิอาโต้',
    price: 109,
    category: Category.COFFEE,
    image: 'https://images.unsplash.com/photo-1485808191679-5f8c7c8f31b5?auto=format&fit=crop&q=80&w=600',
    description: 'กาแฟนมที่มีกลิ่นวานิลลาและราดซอสคาราเมลหวานฉ่ำ'
  },
  {
    id: '8',
    name: 'ลาเต้',
    price: 98,
    category: Category.COFFEE,
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=600',
    description: 'กาแฟใส่นมเยอะๆ เน้นความนุ่มและฟองนมนิดหน่อย'
  },
  {
    id: '9',
    name: 'เดอร์ตี้',
    price: 109,
    category: Category.COFFEE,
    image: 'https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?auto=format&fit=crop&q=80&w=600',
    description: 'นมสดเย็นจัดด้านล่าง ท็อปด้วยช็อตเอสเพรสโซร้อนด้านบน'
  },
  {
    id: '10',
    name: 'ครัวซองต์เนยสด',
    price: 85,
    category: Category.BAKERY,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f40388085?auto=format&fit=crop&q=80&w=600',
    description: 'หอมเนยแท้จากฝรั่งเศส'
  },
  {
    id: '11',
    name: 'เค้กช็อกโกแลต',
    price: 120,
    category: Category.DESSERT,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=600',
    description: 'เข้มข้นถึงใจ'
  }
];

const COLLECTION_NAME = "cafe";

const isPermissionError = (error: any) => {
  return error.code === 'permission-denied' || 
         error.message?.includes('permission') || 
         error.message?.includes('Missing or insufficient permissions');
};

export const fetchProducts = async (): Promise<Product[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
    
    if (querySnapshot.empty) {
        console.log("Firestore empty, returning local data for init");
        return localProducts;
    }
    
    const products: Product[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      products.push({
        id: doc.id,
        name: data.title || data.name,
        price: Number(data.price),
        category: data.category || Category.COFFEE,
        image: data.image || 'https://picsum.photos/300/300',
        description: data.detail || data.description,
        unit: data.unit || 'แก้ว',
        status: data.status || 'In Stock'
      });
    });
    return products;
  } catch (error: any) {
    if (isPermissionError(error)) {
        console.warn("Firestore access denied. Running in Offline Demo Mode.");
        return localProducts;
    }
    console.error("Error fetching products:", error);
    return localProducts;
  }
};

export const addProduct = async (product: Omit<Product, 'id'>): Promise<string> => {
    try {
        const docRef = await addDoc(collection(db, COLLECTION_NAME), {
            title: product.name,
            price: Number(product.price),
            category: product.category,
            image: product.image,
            detail: product.description || '',
            unit: product.unit || '',
            status: product.status || 'In Stock'
        });
        return docRef.id;
    } catch (error: any) {
        if (isPermissionError(error)) {
            console.warn("Permission denied. Adding to local demo data.");
            const newId = `local_${Date.now()}`;
            localProducts.push({
                ...product,
                id: newId
            });
            return newId;
        }
        console.error("Error adding product:", error);
        throw error;
    }
};

export const updateProduct = async (product: Product): Promise<void> => {
    try {
        const productRef = doc(db, COLLECTION_NAME, product.id);
        await updateDoc(productRef, {
            title: product.name,
            price: Number(product.price),
            category: product.category,
            image: product.image,
            detail: product.description || '',
            unit: product.unit || '',
            status: product.status || 'In Stock'
        });
    } catch (error: any) {
        if (isPermissionError(error)) {
            console.warn("Permission denied. Updating local demo data.");
            localProducts = localProducts.map(p => p.id === product.id ? product : p);
            return;
        }
        console.error("Error updating product:", error);
        throw error;
    }
};

export const deleteProduct = async (productId: string): Promise<void> => {
    try {
        await deleteDoc(doc(db, COLLECTION_NAME, productId));
    } catch (error: any) {
        if (isPermissionError(error)) {
            console.warn("Permission denied. Deleting from local demo data.");
            localProducts = localProducts.filter(p => p.id !== productId);
            return;
        }
        console.error("Error deleting product:", error);
        throw error;
    }
};
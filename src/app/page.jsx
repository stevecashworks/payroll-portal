
"use client"
import { Triangle } from "react-loader-spinner";
import styles from "./page.module.css";
import { useEffect } from "react";
import  {useRouter} from "next/navigation"

export default function Home() {
 const  router= useRouter()
  useEffect(()=>{
    setTimeout(()=>{
      router.push("/admin/login")
    }, 2000)
  }, [])
  return (
   <div className={styles.homeCon}>
    <Triangle
visible={true}
height="90"
width="90"
color="#2b445f"
ariaLabel="triangle-loading"
wrapperStyle={{}}
wrapperClass=""
/>

   </div>
  );
}

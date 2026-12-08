import EcranTVOrdinateur from '@/components/EcranTVOrdinateur';
export default async function Page({searchParams}:{searchParams:Promise<{ecran?:string}>}){
 const {ecran}=await searchParams;
 return <EcranTVOrdinateur ecran={ecran==='1'}/>;
}

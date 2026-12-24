import React from 'react'
import { useSelector } from 'react-redux'
import UserDashboard from "../components/UserDashboard.jsx"
import OwnerDashboard from "../components/OwnerDashboard.jsx"
import DeliveryBoyDashboard from "../components/DeliveryBoyDashboard.jsx"

const Home = () => {
 const {userData}=useSelector(state=>state.user)
 return(
  <div>
    {userData.role=="customer" && <UserDashboard/>}
    {userData.role=="owner" && <OwnerDashboard/>}
    {userData.role=="deliveryboy"&& <DeliveryBoyDashboard/>}
  </div>
 )
}

export default Home
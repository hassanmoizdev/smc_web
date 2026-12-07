import { Helmet } from 'react-helmet-async';
import Slidshow from "../components/Slidshow";
import WhySection from "../components/WhySection";
import OurFaculties from "../components/OurFaculties";
import Principal from "../components/Principal";
import SmcNumber from "../components/SmcNumber";
import LatestNews from "../components/LatestNews";
import Affiliation from "../components/Affiliation";
import Footer from "../components/Footer";
import OurLocation from "../components/OurLocation";
import Header from "../components/Header";
import OurVisionAndMission from "../components/OurVisionAndMission";
import LearningOutcomes from "../components/LearningOutcomes";
import JobsAnnouncementModal from "../components/JobsAnnouncementModal";

function Home() {
  return (
    <>                
      <Helmet>
        <title>Home - SMC</title>
      </Helmet>
      <JobsAnnouncementModal />
      <Header />
      <Slidshow />
      <WhySection />
      <OurVisionAndMission />
      <Principal />
      <LearningOutcomes />
      <OurFaculties />
      <SmcNumber />
      <LatestNews />
      <Affiliation />
      <OurLocation />
      <Footer />
    </>
  );
}

export default Home;

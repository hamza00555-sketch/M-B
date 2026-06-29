import { Navigate, Route, Routes } from 'react-router-dom'
import { useApp } from './context/AppContext'
import UserSelect from './screens/UserSelect'
import Home from './screens/Home'
import AddCandidate from './screens/AddCandidate'
import TagsStage1 from './screens/TagsStage1'
import TagsStage2 from './screens/TagsStage2'
import CandidatesList from './screens/CandidatesList'
import CandidateDetail from './screens/CandidateDetail'
import Requirements from './screens/Requirements'
import MissingQuestions from './screens/MissingQuestions'
import Compare from './screens/Compare'
import FullPlan from './screens/FullPlan'

export default function App() {
  const { user } = useApp()

  // قبل اختيار المستخدم: شاشة الاختيار فقط
  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<UserSelect />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/add" element={<AddCandidate />} />
      <Route path="/candidate/:id/tags1" element={<TagsStage1 />} />
      <Route path="/candidate/:id/tags2" element={<TagsStage2 />} />
      <Route path="/candidate/:id" element={<CandidateDetail />} />
      <Route path="/candidates" element={<CandidatesList />} />
      <Route path="/requirements" element={<Requirements />} />
      <Route path="/questions" element={<MissingQuestions />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/plan" element={<FullPlan />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

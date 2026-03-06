import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_BASE } from "../utils/config";

export default function ProjectDetail() {
  const { id } = useParams();   // get id from URL
  const [project, setProject] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/projects/${id}/?format=json`)
      .then(res => res.json())
      .then(data => setProject(data))
      .catch(err => console.error(err));
  }, [id]);

  if (!project) return <p>Loading...</p>;

  return (
    <div>
      <h1>{project.project_title}</h1>
      <p><b>Domain:</b> {project.domain}</p>
      <p><b>Guide:</b> {project.guide_name}</p>
      <p>{project.abstract}</p>

      <a href={project.file_name} target="_blank">
        Download PDF
      </a>
    </div>
  );
}

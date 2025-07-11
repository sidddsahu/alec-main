

import React, { useState, useEffect } from "react";
import { Card, Button } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import { toast } from "react-toastify";

const FoundationCourses = ({
  selectedCategoryId,
  selectedSubCategoryId,
  useNewFilter = false ,
}) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const { id: courseId } = useParams();



const fetchCourses = async () => {
  setLoading(true);
  try {
    const { data } = await axios.get("http://localhost:8000/api/alldisplay");

    if (data && Array.isArray(data)) {
      // Log all course category names to debug
      data.forEach(course => {
        const categoryName = typeof course.category === "object"
          ? course.category?.name
          : course.category;
        // console.log("Course category:", categoryName);
      });

      // Step 1: Try Live Courses
      const liveCourses = data.filter(course => {
        const categoryName = typeof course.category === "object"
          ? course.category?.name?.trim()
          : course.category?.trim();
        return categoryName === "Live Course";
      });

      let finalCourses = [];

      if (liveCourses.length > 0) {
        finalCourses = liveCourses;
        // console.log("✅ Showing Live Courses:", liveCourses.length);
      } else {
        // Step 2: Fallback to Recorded Courses
        const recordedCourses = data.filter(course => {
          const categoryName = typeof course.category === "object"
            ? course.category?.name?.trim()
            : course.category?.trim();
          return categoryName === "Recorded Course";
        });

        finalCourses = recordedCourses;
        // console.log("⚠️ No Live Courses. Showing Recorded Courses:", recordedCourses.length);
      }

      setCourses(finalCourses);
      filterCourses(finalCourses);
    } else {
      toast.error("Invalid course data received.");
    }
  } catch (error) {
    console.error("❌ Error fetching courses:", error);
    toast.error("Failed to load courses. Please try again.");
  } finally {
    setLoading(false);
  }
};


  // const filterCourses = (coursesList) => {
  //   let filtered = [...coursesList];

  //   console.log("Filtering with:", {
  //     selectedCategoryId,
  //     selectedSubCategoryId,
  //     courseId,
  //     totalCourses: coursesList.length,
  //   });

  //   if (useNewFilter) {
  //     if (selectedCategoryId) {
  //       filtered = filtered.filter(
  //         (course) =>
  //           course.category &&
  //           course.category._id?.toString() === selectedCategoryId.toString()
  //       );
  //     }

  //     filtered = filtered.filter((course) => {
  //       console.log(
  //         "Filtering course:",
  //         course.subCategory?._id,
  //         "vs",
  //         selectedSubCategoryId
  //       );
  //       return (
  //         course.subCategory &&
  //         course.subCategory._id?.toString() ===
  //           selectedSubCategoryId.toString()
  //       );
  //     });

  //     if (courseId) {
  //       filtered = filtered.filter(
  //         (course) =>
  //           course._id?.toString() === courseId.toString() ||
  //           course.subsubCategory?._id?.toString() === courseId.toString()
  //       );
  //     }
  //   } else {
  //     if (courseId) {
  //       filtered = filtered.filter(
  //         (course) =>
  //           course.subsubCategory?._id?.toString() === courseId.toString()
  //       );
  //     } else if (selectedCategoryId) {
  //       filtered = filtered.filter(
  //         (course) =>
  //           course.category &&
  //           course.category._id?.toString() === selectedCategoryId.toString()
  //       );
  //     }
  //   }

  //   console.log("Filtered result count:", filtered.length);
  //   setFilteredCourses(filtered);
  // };


const filterCourses = (coursesList) => {
  let filtered = [...coursesList];

  // console.log("Filtering with:", {
  //   selectedCategoryId,
  //   selectedSubCategoryId,
  //   courseId,
  //   totalCourses: coursesList.length,
  // });

  if (useNewFilter) {
    if (selectedCategoryId) {
      filtered = filtered.filter(
        (course) =>
          course.category &&
          course.category._id?.toString() === selectedCategoryId?.toString()
      );
    }

    if (selectedSubCategoryId) {
      filtered = filtered.filter((course) => {
        // console.log(
        //   "Filtering course:",
        //   course.subCategory?._id,
        //   "vs",
        //   selectedSubCategoryId
        // );
        return (
          course.subCategory &&
          course.subCategory._id?.toString() === selectedSubCategoryId?.toString()
        );
      });
    }

    if (courseId) {
      filtered = filtered.filter(
        (course) =>
          course._id?.toString() === courseId?.toString() ||
          course.subsubCategory?._id?.toString() === courseId?.toString()
      );
    }
  } else {
    if (courseId) {
      filtered = filtered.filter(
        (course) =>
          course.subsubCategory?._id?.toString() === courseId?.toString()
      );
    } else if (selectedCategoryId) {
      filtered = filtered.filter(
        (course) =>
          course.category &&
          course.category._id?.toString() === selectedCategoryId?.toString()
      );
    }
  }

  // console.log("Filtered result count:", filtered.length);
  setFilteredCourses(filtered);
};



  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (courses.length > 0) {
      filterCourses(courses);
    }
  }, [selectedCategoryId, selectedSubCategoryId, courseId]);

  if (loading) {
    return (
      <div className="py-4 text-center" style={{ backgroundColor: "#f5f7fa" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const showAllCoursesHeader =
    !courseId && !selectedCategoryId && !selectedSubCategoryId;

  return (
    <div className="py-4" style={{ backgroundColor: "#f5f7fa" }}>
      <div className="container">
        {showAllCoursesHeader && (
          <h3 className="text-center mb-4 fw-bold text-dark">
            All Foundation Courses
          </h3>
        )}

        <div className="row g-4">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course) => {
              const courseId = course._id || course.id;
              const imageSrc = Array.isArray(course.images)
                ? course.images[0]
                : course.images;

              return (
                <div className="col-md-6" key={courseId}>
                  <Card className="h-100 shadow-sm border-0">
                    <Card.Img
                      variant="top"
                      src={imageSrc}
                      alt="Course"
                      style={{ height: "250px", objectFit: "cover" }}
                    />
                    <Card.Body className="p-3">
                      <div className="d-flex align-items-center justify-content-center">
                        <span className="text-center fw-bold fs-5">
                          {course.subCategory?.name || "N/A"}
                        </span>
                      </div>
                      <Card.Title className="fs-5 text-primary mb-2">
                        {course.Coursename || course.title}
                      </Card.Title>
                      <div className="small">
                        <CourseDetail
                          label="Judiciary:"
                          value={course?.subsubCategory?.name}
                        />
                        <CourseDetail
                          label="Price:"
                          value={`₹ ${course.Price}`}
                        />
                        <CourseDetail
                          label="Duration:"
                          value={course.Durations}
                        />
                        <CourseDetail
                          label="Faculty:"
                          value={course.TrainerName}
                        />
                        <CourseDetail
                          label="Type:"
                          value={course.category?.name}
                        />
                      </div>
                    </Card.Body>
                    <Card.Footer className="bg-white border-0 p-3 pt-0">
                      <Link
                        to={`/courses/${courseId}`}
                        className="btn w-100 mb-2"
                        style={{ backgroundColor: "#C81A1E", color: "white" }}
                      >
                        View Details
                      </Link>
                      <div className="d-flex gap-2">
                        <Button
                          variant="outline-danger"
                          className="w-50 btn-sm"
                        >
                          Free Demo
                        </Button>
                        <Link className="w-50" to={`/courses/${courseId}`}>
                          <Button
                            variant="outline-dark"
                            className="w-100 btn-sm"
                          >
                            Explore
                          </Button>
                        </Link>
                      </div>
                    </Card.Footer>
                  </Card>
                </div>
              );
            })
          ) : (
            <NoCoursesFound
              hasSelection={
                !!(courseId || selectedCategoryId || selectedSubCategoryId)
              }
              onRetry={fetchCourses}
            />
          )}
        </div>
      </div>
    </div>
  );
};

const CourseDetail = ({ label, value }) => (
  <div className="d-flex justify-content-between">
    <span className="fw-semibold">{label}</span>
    <span>{value || "N/A"}</span>
  </div>
);

const NoCoursesFound = ({ hasSelection, onRetry }) => (
  <div className="col-12 text-center py-5">
    <h5>No courses found {hasSelection ? "for this selection" : ""}</h5>
    {!hasSelection && (
      <Button variant="primary" onClick={onRetry} className="mt-3">
        Retry Loading Courses
      </Button>
    )}
  </div>
);

export default FoundationCourses;

import React, { useEffect, useState } from "react";
import { Nav, Offcanvas, Button } from "react-bootstrap";
import { fetchcategory, fetchSubcategory } from "../../api";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router-dom";

const SidebarContent = ({
  activeTab,
  setActiveTab,
  setSelectedCategoryId,
  setSelectedSubCategoryId,
}) => {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  useEffect(() => {
    const fetchAllSubcategories = async () => {
      try {
        const response = await fetchSubcategory();
        if (response.data) {
          setSubCategories(response.data);
        }
      } catch (error) {
        console.error("Error fetching subcategories:", error);
        toast.error("Failed to load subcategories. Please try again.");
      }
    };
    fetchAllSubcategories();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      try {
        const response = await fetchcategory();
        if (response.data) {
          setCategories(response.data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        toast.error("Failed to load categories. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const titleToTabMap = {
    "Recorded Course": "target",
    "Prelims Test Series": "prelims",
    "Mains Test Series": "mains",
    "Test Series": "mains",
    "Live Course": "foundation",
  };

  const handleCourseClick = (courseId1, title) => {
    const isSelected = selectedCourse === courseId1;
    const newCourseId = isSelected ? null : courseId1;
    setSelectedCourse(newCourseId);
    setSelectedCategoryId(newCourseId);

    const tabValue = titleToTabMap[title];
    if (tabValue) {
      setActiveTab(tabValue);
    } else {
      console.warn("Unhandled title:", title);
    }

    navigate(`/coursesone/${courseId1}`, {
      state: { categoryTitle: title },
    });
    setShowMobileSidebar(false);
  };

  const handleSubCategoryClick = (subCatId, title) => {
    const newSubCatId = activeTab === subCatId ? null : subCatId;

    const tabValue = titleToTabMap[title];
    if (tabValue) {
      setActiveTab(tabValue);
    } else {
      console.warn("Unhandled title:", title);
    }

    navigate(`/coursesone/${subCatId}`, {
      state: { categoryTitle: title },
    });
    setSelectedSubCategoryId(newSubCatId);
    setShowMobileSidebar(false);
  };

  const filteredSubCategories = selectedCourse
    ? subCategories.filter((subCat) => subCat.category === selectedCourse)
    : subCategories;

  useEffect(() => {
    if (courseId) {
      setSelectedCourse(courseId);
      setSelectedCategoryId(courseId);
    }
  }, [courseId, setSelectedCategoryId]);

  const renderSidebarContent = () => (
    <div className="p-3" style={{ maxHeight: "80vh", overflowY: "auto" }}>
      <h5 className="fw-bold mb-3 border-bottom pb-2">Judiciary</h5>
      <div className="mb-4">
        <Nav className="flex-column gap-2">
          {filteredSubCategories.map((subCategory) => (
            <div className="form-check" key={subCategory._id}>
              <input
                className="form-check-input"
                type="checkbox"
                checked={activeTab === subCategory._id}
                onChange={() =>
                  handleSubCategoryClick(subCategory._id, subCategory.name)
                }
                id={`subcat-${subCategory._id}`}
              />
              <label
                className={`form-check-label fw-medium ${
                  activeTab === subCategory._id ? "text-primary fw-bold" : ""
                }`}
                htmlFor={`subcat-${subCategory._id}`}
              >
                {subCategory.name}
              </label>
            </div>
          ))}
        </Nav>
      </div>

      <h5 className="fw-bold mb-3 border-bottom pb-2">Courses</h5>
      <div className="mb-4">
        <Nav className="flex-column gap-2">
          

          {/* Regular categories */}
          {categories
  .filter((category) => category.name !== "Test Series")
  .map((category) => (
    <div className="form-check" key={category._id}>
      <input
        className="form-check-input"
        type="checkbox"
        checked={selectedCourse === category._id}
        onChange={() => handleCourseClick(category._id, category.name)}
        id={`course-${category._id}`}
      />
      <label
        className={`form-check-label fw-medium ${
          selectedCourse === category._id ? "text-primary fw-bold" : ""
        }`}
        htmlFor={`course-${category._id}`}
      >
        {category.name}
      </label>
    </div>
  ))}

          {/* Hardcoded Prelims/Mains when tab is set */}
          {
            [
              {
                _id: "64fe3c2b9e5a0c3a0fba22a1",
                title: "Prelims Test Series",
              },
              {
                _id: "64fe3c2b9e5a0c3a0fba22a2",
                title: "Mains Test Series",
              },
            ].map((subCategory) => (
              <div className="form-check" key={subCategory._id}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={activeTab === titleToTabMap[subCategory.title]}
                  onChange={() =>
                    handleSubCategoryClick(
                      subCategory._id,
                      subCategory.title
                    )
                  }
                  id={`subcat-${subCategory._id}`}
                />
                <label
                  className={`form-check-label fw-medium ${
                    activeTab === subCategory._id
                      ? "text-primary fw-bold"
                      : ""
                  }`}
                  htmlFor={`subcat-${subCategory._id}`}
                >
                  {subCategory.title}
                </label>
              </div>
            ))}
        </Nav>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="d-md-none d-flex justify-content-between">
        <h4 className="mb-0">Explore Our Courses</h4>
        <Button
          className="td_btn_in td_white_color td_accent_bg border-0 mb-0 py-2 fw-semibold"
          onClick={() => setShowMobileSidebar(true)}
        >
          ☰ Filter
        </Button>
      </div>

      {/* Mobile Sidebar */}
      <Offcanvas
        show={showMobileSidebar}
        onHide={() => setShowMobileSidebar(false)}
        placement="top"
        style={{ height: "80%" }}
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Filter Options</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body style={{ overflowY: "auto" }}>
          {renderSidebarContent()}
        </Offcanvas.Body>
      </Offcanvas>

      {/* Desktop Sidebar */}
      <div className="d-none d-md-block">{renderSidebarContent()}</div>
    </>
  );
};

export default SidebarContent;

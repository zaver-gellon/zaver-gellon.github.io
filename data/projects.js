// Projects render from this list. Add one by copying an object.
// image: a file in images/. Leave it "" to use the grayscale placeholder.
// href: an internal project page, or an external URL.
// github: used when href is empty. The profile link below is a placeholder.
window.PROJECTS = [
  {
    title: "Autonomous Non-Kinetic Interceptor Drone",
    description:
      "Placeholder. A small autonomous aircraft for non-kinetic intercept, covering airframe, flight control, and onboard sensing.",
    image: "images/interceptor-drone.svg",
    alt: "Top-down line drawing of a quadcopter interceptor",
    github: "https://github.com/zaver-gellon",
  },
  {
    title: "Hybrid LiPo + Supercapacitor Power System",
    description:
      "In progress, design phase. A power-electronics add-on for the interceptor: the 4S LiPo supplies cruise, and a supercapacitor bank is planned to cover the sprint.",
    image: "images/hybrid-power.svg",
    alt: "Line drawing of a four-cell LiPo pack, a converter board, and a supercapacitor bank",
    href: "projects/hybrid-power.html",
    linkLabel: "View project",
  },
  {
    title: "Low-Power Ground Vibration Sensor",
    description:
      "In progress, concept stage. A planned geophone sensor with a low-noise analog front end, battery power, and a sleep mode, for perimeter and seismic monitoring.",
    image: "images/vibration-sensor.svg",
    alt: "Line drawing of a ground geophone connected to an analog sensor board",
    href: "projects/vibration-sensor.html",
    linkLabel: "View project",
  },
];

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
    // Temporary card art. Replace this file, or point image at the new drawing.
    image: "images/hybrid-power-system.png",
    alt: "Concept illustration of a LiPo pack, converter board, three supercapacitors, and a motor output",
    href: "projects/hybrid-power.html",
    linkLabel: "View project",
  },
  {
    title: "Low-Power Ground Vibration Sensor",
    description:
      "In progress, concept stage. A planned geophone sensor with a low-noise analog front end, battery power, and a sleep mode, for perimeter and seismic monitoring.",
    // Temporary card art. Replace this file, or point image at the new drawing.
    image: "images/ground-vibration-sensor.png",
    alt: "Concept illustration of a geophone in the ground connected to a board with amplifier, filter, ADC, microcontroller, and battery",
    href: "projects/vibration-sensor.html",
    linkLabel: "View project",
  },
];

pub fn normalize(value: f64, min: f64, max: f64) -> f64 {
    if max < min {
        return min;
    }

    value.clamp(min, max)
}

#[cfg(test)]
mod tests {
    use super::normalize;

    #[test]
    fn clamps_to_bounds() {
        assert_eq!(normalize(5.0, 0.0, 2.0), 2.0);
        assert_eq!(normalize(-1.0, 0.0, 2.0), 0.0);
    }
}
